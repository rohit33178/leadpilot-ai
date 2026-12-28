-- Initialize profiles for users who registered before the foundation trigger existed.
insert into public.profiles(id, full_name)
select u.id, nullif(left(trim(coalesce(u.raw_user_meta_data->>'full_name', '')), 100), '')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;
