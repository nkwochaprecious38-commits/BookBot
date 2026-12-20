\set ON_ERROR_STOP off
insert into auth.users(id,email,raw_user_meta_data) values
 ('aaaaaaaa-0000-0000-0000-000000000001','alice@a.com','{"app":"bookbot","full_name":"Alice","firm_name":"Alpha CPAs"}'),
 ('bbbbbbbb-0000-0000-0000-000000000002','bob@b.com','{"app":"bookbot","full_name":"Bob","firm_name":"Beta Books"}'),
 ('cccccccc-0000-0000-0000-000000000003','other@app.com','{"full_name":"Other App User"}');
select 'orgs created (expect 2):', count(*) from bb_organizations;
select 'subs created (expect 2):', count(*) from bb_subscriptions;
select 'other-app user got org? (expect 0):', count(*) from bb_org_members where email='other@app.com';
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
insert into bb_clients(org_id,name) select id,'Alpha Client' from bb_organizations where name='Alpha CPAs';
select 'alice sees own clients (expect 1):', count(*) from bb_clients;
select 'alice sees orgs (expect 1):', count(*) from bb_organizations;
select set_config('request.jwt.claim.sub','bbbbbbbb-0000-0000-0000-000000000002',false);
select 'bob sees alice clients (expect 0):', count(*) from bb_clients;
\echo '-- bob tries to insert into alpha org (expect RLS error):'
insert into bb_clients(org_id,name) select id,'Evil' from bb_organizations; 
insert into bb_clients(org_id,name) values ((select org_id from bb_org_members where email='alice@a.com' limit 1),'Evil2');
\echo '-- bob tries to upgrade his own subscription (expect 0 rows / error):'
update bb_subscriptions set plan='scale', status='active';
select 'bob plan still none (expect none):', plan from bb_subscriptions;
\echo '-- bob tries to make himself admin of alpha:'
update bb_org_members set role='owner' where email='bob@b.com';
reset role;
select 'bob role unchanged (expect owner of own org):', role from bb_org_members where email='bob@b.com';
-- invite flow
set role authenticated; select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
insert into bb_org_invites(org_id,email,role) select id,'viewer@a.com','viewer' from bb_organizations where name='Alpha CPAs';
reset role;
insert into auth.users(id,email,raw_user_meta_data) values ('dddddddd-0000-0000-0000-000000000004','viewer@a.com','{"app":"bookbot","full_name":"Vi"}');
select 'viewer joined alpha as viewer (expect viewer, Alpha org):', m.role, o.name from bb_org_members m join bb_organizations o on o.id=m.org_id where m.email='viewer@a.com';
select 'orgs total (expect 2, none for invitee):', count(*) from bb_organizations;
set role authenticated; select set_config('request.jwt.claim.sub','dddddddd-0000-0000-0000-000000000004',false);
select 'viewer sees alpha clients (expect 1):', count(*) from bb_clients;
\echo '-- viewer insert (expect RLS error):'
insert into bb_clients(org_id,name) select org_id,'x' from bb_org_members where email='viewer@a.com';
\echo '-- viewer credentials read (expect 0):'
reset role; insert into bb_credentials(org_id,label,secret_enc) select org_id,'L','enc' from bb_org_members where email='alice@a.com';
set role authenticated; select set_config('request.jwt.claim.sub','dddddddd-0000-0000-0000-000000000004',false);
select 'viewer cred count (expect 0):', count(*) from bb_credentials;
select set_config('request.jwt.claim.sub','aaaaaaaa-0000-0000-0000-000000000001',false);
select 'alice cred count (expect 1):', count(*) from bb_credentials;
-- contact form as anon
reset role; set role anon; insert into bb_contact_messages(name,email,message) values ('x','x@x.com','hello'); select 'anon contact insert ok'; 
\echo '-- anon read contact (expect permission denied):'
select count(*) from bb_contact_messages;
