begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(18);

insert into auth.users(id, email, email_confirmed_at, raw_user_meta_data)
values
  ('10000000-0000-0000-0000-000000000001', 'owner@example.com', now(), '{"full_name":"Owner"}'),
  ('10000000-0000-0000-0000-000000000002', 'other@example.com', now(), '{"full_name":"Other"}');
select is((select full_name from public.profiles where id = '10000000-0000-0000-0000-000000000001'), 'Owner', 'signup creates profile');

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
select public.create_tenant('Agency One') as first_tenant \gset
select is((select count(*) from public.tenant_memberships where tenant_id = :'first_tenant'::uuid and role = 'owner'), 1::bigint, 'creator is owner');
select public.create_tenant('Agency Three') as third_tenant \gset
select is((select count(*) from public.tenant_memberships where user_id = auth.uid() and role = 'owner'), 2::bigint, 'one user can own multiple agencies');
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
select public.create_tenant('Agency Two') as second_tenant \gset
select is((select count(*) from public.tenants where id = :'first_tenant'::uuid), 0::bigint, 'other tenant is hidden');
select is((select count(*) from public.tenant_memberships where tenant_id = :'first_tenant'::uuid), 0::bigint, 'other memberships are hidden');
select throws_ok(format('select public.create_invitation(%L::uuid, %L, %L::public.membership_role)', :'first_tenant', 'other@example.com', 'admin'), '42501', null, 'cannot invite to another tenant');
select throws_ok(format('select public.rename_tenant(%L::uuid, %L)', :'first_tenant', 'Changed'), '42501', null, 'cannot rename another tenant');
select throws_ok($$update public.profiles set full_name = 'Changed' where id = '10000000-0000-0000-0000-000000000001'$$, '42501', null, 'direct profile writes denied');
select lives_ok($$select public.update_profile('Updated Other')$$, 'user can update own profile');
select is((select full_name from public.profiles where id = auth.uid()), 'Updated Other', 'profile update affects caller');
select throws_ok('select * from public.tenant_invitations', '42501', null, 'invitation hashes cannot be read');
select throws_ok(format('insert into public.tenant_memberships(tenant_id,user_id,role) values (%L::uuid,%L::uuid,%L)', :'first_tenant', '10000000-0000-0000-0000-000000000002', 'owner'), '42501', null, 'direct membership writes denied');
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
select public.create_invitation(:'first_tenant'::uuid, 'other@example.com', 'agent') as invite_token \gset
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
select is(public.accept_invitation(:'invite_token'), :'first_tenant'::uuid, 'verified recipient joins invited tenant');
select throws_ok(format('select public.accept_invitation(%L)', :'invite_token'), '42501', null, 'invitation cannot be replayed');
select is((select count(*) from public.tenant_memberships where tenant_id = :'first_tenant'::uuid and user_id = auth.uid() and role = 'agent'), 1::bigint, 'invited role is stored');
reset role;
set local role anon;
select throws_ok('select * from public.tenants', '42501', null, 'anonymous tenant reads denied');
select throws_ok($$select public.create_tenant('Anonymous')$$, '42501', null, 'anonymous cannot create tenants');
select throws_ok($$select public.update_profile('Anonymous')$$, '42501', null, 'anonymous cannot update profiles');
reset role;
select * from finish();
rollback;
