create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create type public.membership_role as enum ('owner', 'admin', 'agent');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.tenant_memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.membership_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);
create index tenant_memberships_user_idx on public.tenant_memberships(user_id);
create table public.tenant_invitations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  email text not null check (char_length(email) <= 254),
  role public.membership_role not null check (role in ('admin', 'agent')),
  token_hash bytea not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tenant_invitations_tenant_idx on public.tenant_invitations(tenant_id);

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger tenants_touch before update on public.tenants for each row execute function public.touch_updated_at();
create trigger memberships_touch before update on public.tenant_memberships for each row execute function public.touch_updated_at();
create trigger invitations_touch before update on public.tenant_invitations for each row execute function public.touch_updated_at();

create function public.initialize_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n text;
begin
  n := left(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), 100);
  insert into public.profiles(id, full_name) values (new.id, nullif(n, ''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.initialize_profile();

-- A definer helper avoids recursive membership policies. It only checks the current identity.
create function public.has_tenant_access(p_tenant_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.tenant_memberships m
    where m.tenant_id = p_tenant_id and m.user_id = (select auth.uid()));
$$;
create function public.has_tenant_admin(p_tenant_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.tenant_memberships m
    where m.tenant_id = p_tenant_id and m.user_id = (select auth.uid())
      and m.role in ('owner', 'admin'));
$$;

-- Check at commit so a tenant and its initial owner can be inserted together.
create function public.require_tenant_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
declare tid uuid;
begin
  if tg_table_name = 'tenants' then
    tid := new.id;
  else
    tid := old.tenant_id;
  end if;
  if exists(select 1 from public.tenants where id = tid)
    and not exists(select 1 from public.tenant_memberships where tenant_id = tid and role = 'owner') then
    raise exception 'A tenant must have an owner' using errcode = '23514';
  end if;
  return null;
end;
$$;
create constraint trigger tenant_requires_owner after insert on public.tenants
deferrable initially deferred for each row execute function public.require_tenant_owner();
create constraint trigger membership_preserves_owner after update or delete on public.tenant_memberships
deferrable initially deferred for each row execute function public.require_tenant_owner();

alter table public.profiles enable row level security;
alter table public.tenants enable row level security;
alter table public.tenant_memberships enable row level security;
alter table public.tenant_invitations enable row level security;
create policy profile_read_self on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy tenant_read_member on public.tenants for select to authenticated using (public.has_tenant_access(id));
create policy membership_read_tenant on public.tenant_memberships for select to authenticated using (public.has_tenant_access(tenant_id));

-- Writes go through the functions below. Invitation hashes are never readable by clients.
revoke all on public.profiles, public.tenants, public.tenant_memberships, public.tenant_invitations from anon, authenticated;
grant select on public.profiles, public.tenants, public.tenant_memberships to authenticated;

create function public.create_tenant(p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); tid uuid; n text := trim(p_name);
begin
  if uid is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if n is null or char_length(n) not between 2 and 100 then raise exception 'Invalid agency name'; end if;
  insert into public.tenants(name) values (n) returning id into tid;
  insert into public.tenant_memberships(tenant_id, user_id, role) values (tid, uid, 'owner');
  return tid;
end;
$$;

create function public.create_invitation(p_tenant_id uuid, p_email text, p_role public.membership_role)
returns text language plpgsql security definer set search_path = '' as $$
declare token text; e text := lower(trim(p_email));
begin
  if auth.uid() is null or not public.has_tenant_admin(p_tenant_id) then
    raise exception 'Agency admin access required' using errcode = '42501';
  end if;
  if e is null or char_length(e) > 254 or e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or p_role is null or p_role not in ('admin', 'agent') then raise exception 'Invalid invitation'; end if;
  token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.tenant_invitations(tenant_id, email, role, token_hash, expires_at, created_by)
  values (p_tenant_id, e, p_role, extensions.digest(token, 'sha256'), now() + interval '7 days', auth.uid());
  return token;
end;
$$;

create function public.accept_invitation(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); email_address text; invitation public.tenant_invitations%rowtype;
begin
  if uid is null or p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid or expired invitation' using errcode = '42501';
  end if;
  select lower(email) into email_address from auth.users where id = uid and email_confirmed_at is not null;
  select * into invitation from public.tenant_invitations
    where token_hash = extensions.digest(p_token, 'sha256') for update;
  if not found or invitation.accepted_at is not null or invitation.expires_at <= now()
    or email_address is null or invitation.email <> email_address then
    raise exception 'Invalid or expired invitation' using errcode = '42501';
  end if;
  insert into public.tenant_memberships(tenant_id, user_id, role)
    values (invitation.tenant_id, uid, invitation.role)
    on conflict (tenant_id, user_id) do nothing;
  update public.tenant_invitations set accepted_at = now() where id = invitation.id;
  return invitation.tenant_id;
end;
$$;

create function public.update_profile(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_name is null or char_length(trim(p_name)) not between 1 and 100 then raise exception 'Invalid name'; end if;
  update public.profiles set full_name = trim(p_name) where id = auth.uid();
end;
$$;
create function public.rename_tenant(p_tenant_id uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.has_tenant_admin(p_tenant_id) then
    raise exception 'Agency admin access required' using errcode = '42501';
  end if;
  if p_name is null or char_length(trim(p_name)) not between 2 and 100 then raise exception 'Invalid agency name'; end if;
  update public.tenants set name = trim(p_name) where id = p_tenant_id;
end;
$$;

revoke all on function public.touch_updated_at(), public.initialize_profile(), public.require_tenant_owner() from public, anon, authenticated;
revoke all on function public.has_tenant_access(uuid), public.has_tenant_admin(uuid),
  public.create_tenant(text), public.create_invitation(uuid, text, public.membership_role),
  public.accept_invitation(text), public.update_profile(text), public.rename_tenant(uuid, text) from public, anon, authenticated;
grant execute on function public.has_tenant_access(uuid), public.has_tenant_admin(uuid),
  public.create_tenant(text), public.create_invitation(uuid, text, public.membership_role),
  public.accept_invitation(text), public.update_profile(text), public.rename_tenant(uuid, text) to authenticated;
