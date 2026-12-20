-- BookBot schema. Every object is prefixed bb_ so it can share a Supabase project with other apps. Run once in Supabase Dashboard > SQL Editor (or `supabase db push`).
create extension if not exists pgcrypto;

-- ───────── Core tenancy ─────────
create table if not exists public.bb_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.bb_org_members (
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','viewer')),
  email text,
  full_name text,
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
create table if not exists public.bb_org_invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('admin','member','viewer')),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
create table if not exists public.bb_subscriptions (
  org_id uuid primary key references public.bb_organizations(id) on delete cascade,
  plan text not null default 'none' check (plan in ('none','starter','growth','scale')),
  status text not null default 'inactive' check (status in ('inactive','active','past_due','canceled')),
  stripe_customer_id text,
  stripe_subscription_id text,
  licenses int not null default 1,
  source text,               -- 'stripe_webhook' | 'admin'
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- helper: is the calling user a member (optionally with one of the roles)?
create or replace function public.bb_is_member(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bb_org_members m where m.org_id = o and m.user_id = auth.uid());
$$;
create or replace function public.bb_is_admin(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bb_org_members m where m.org_id = o and m.user_id = auth.uid() and m.role in ('owner','admin'));
$$;
create or replace function public.bb_can_write(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bb_org_members m where m.org_id = o and m.user_id = auth.uid() and m.role in ('owner','admin','member'));
$$;

-- ───────── Product data ─────────
create table if not exists public.bb_clients (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  name text not null,
  contact_email text,
  industry text,
  entity_type text,
  status text not null default 'active' check (status in ('onboarding','active','paused','archived')),
  created_at timestamptz not null default now()
);
create table if not exists public.bb_connections (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid not null references public.bb_clients(id) on delete cascade,
  institution text not null,
  account_name text not null,
  account_type text not null default 'checking',
  last4 text,
  status text not null default 'connected' check (status in ('connected','disconnected','attention')),
  balance numeric(14,2) not null default 0,
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.bb_transactions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid not null references public.bb_clients(id) on delete cascade,
  connection_id uuid references public.bb_connections(id) on delete set null,
  txn_date date not null,
  description text not null,
  amount numeric(14,2) not null,          -- negative = money out
  category text,
  ai_category text,
  confidence numeric(4,3),
  reasoning text,
  status text not null default 'uncategorized' check (status in ('uncategorized','auto_posted','needs_review','approved','rejected')),
  source text not null default 'manual',
  created_at timestamptz not null default now()
);
create index if not exists bb_transactions_org_client on public.bb_transactions(org_id, client_id, txn_date desc);
create table if not exists public.bb_reconciliations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid not null references public.bb_clients(id) on delete cascade,
  connection_id uuid references public.bb_connections(id) on delete set null,
  period_end date not null,
  statement_balance numeric(14,2) not null,
  ledger_balance numeric(14,2) not null,
  variance numeric(14,2) not null,
  matched_count int not null default 0,
  unmatched_statement jsonb not null default '[]',
  unmatched_ledger jsonb not null default '[]',
  status text not null default 'open' check (status in ('open','balanced','resolved')),
  created_at timestamptz not null default now()
);
create table if not exists public.bb_documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid references public.bb_clients(id) on delete set null,
  name text not null,
  folder text not null default 'General',
  storage_path text not null,
  size_bytes bigint not null default 0,
  mime_type text,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.bb_tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid references public.bb_clients(id) on delete set null,
  project text,
  title text not null,
  description text,
  status text not null default 'todo' check (status in ('todo','in_progress','blocked','done')),
  priority text not null default 'normal' check (priority in ('low','normal','high')),
  due_date date,
  assignee_id uuid references auth.users(id),
  recurring text check (recurring in ('weekly','monthly','quarterly') or recurring is null),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.bb_credentials (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid references public.bb_clients(id) on delete set null,
  label text not null,
  url text,
  username text,
  secret_enc text not null,               -- AES-256-GCM, encrypted server-side
  notes text,
  created_at timestamptz not null default now()
);
create table if not exists public.bb_activity (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid references public.bb_clients(id) on delete set null,
  parent_id uuid references public.bb_activity(id) on delete cascade,
  kind text not null default 'message' check (kind in ('message','request','system')),
  body text not null,
  resolved boolean not null default false,
  author_id uuid references auth.users(id),
  author_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.bb_anomalies (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid not null references public.bb_clients(id) on delete cascade,
  transaction_id uuid references public.bb_transactions(id) on delete cascade,
  kind text not null,
  severity text not null default 'medium' check (severity in ('low','medium','high')),
  detail text not null,
  status text not null default 'open' check (status in ('open','dismissed','resolved')),
  created_at timestamptz not null default now()
);
create table if not exists public.bb_journal_schedules (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid references public.bb_clients(id) on delete set null,
  kind text not null check (kind in ('loan','prepaid','depreciation')),
  name text not null,
  principal numeric(14,2) not null,
  annual_rate numeric(7,4) not null default 0,
  periods int not null,
  start_date date not null,
  debit_account text not null,
  credit_account text not null,
  entries jsonb not null default '[]',
  status text not null default 'draft' check (status in ('draft','posted')),
  created_at timestamptz not null default now()
);
create table if not exists public.bb_close_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  client_id uuid not null references public.bb_clients(id) on delete cascade,
  period text not null,                   -- 'YYYY-MM'
  step text not null,
  done boolean not null default false,
  done_at timestamptz,
  unique (client_id, period, step)
);
create table if not exists public.bb_onboarding_steps (
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  step_key text not null,
  done boolean not null default false,
  primary key (org_id, step_key)
);
create table if not exists public.bb_notifications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,   -- null = whole org
  title text not null,
  body text,
  href text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.bb_usage_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.bb_organizations(id) on delete cascade,
  kind text not null,                     -- 'ai_categorize' | 'ai_review' | 'ai_assist'
  units int not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists bb_usage_org_time on public.bb_usage_events(org_id, created_at desc);

-- public forms (anonymous insert only)
create table if not exists public.bb_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, topic text, message text not null,
  created_at timestamptz not null default now()
);

-- ───────── Row Level Security ─────────
alter table public.bb_organizations enable row level security;
alter table public.bb_org_members enable row level security;
alter table public.bb_org_invites enable row level security;
alter table public.bb_subscriptions enable row level security;
alter table public.bb_contact_messages enable row level security;

create policy org_select on public.bb_organizations for select using (public.bb_is_member(id));
create policy org_update on public.bb_organizations for update using (public.bb_is_admin(id));
create policy mem_select on public.bb_org_members for select using (public.bb_is_member(org_id));
-- Admins can change roles, but only the firm's actual owner row may hold the 'owner' role.
create policy mem_admin_write on public.bb_org_members for update using (public.bb_is_admin(org_id))
  with check (public.bb_is_admin(org_id) and (role in ('admin','member','viewer') or user_id = (select o.owner_id from public.bb_organizations o where o.id = org_id)));
-- Any member may rename themselves (and nothing else) through this function.
create or replace function public.bb_set_my_name(n text) returns void
language sql security definer set search_path = public as $$
  update public.bb_org_members set full_name = left(n, 120) where user_id = auth.uid();
$$;
revoke all on function public.bb_set_my_name(text) from public, anon;
grant execute on function public.bb_set_my_name(text) to authenticated;
create policy mem_admin_delete on public.bb_org_members for delete using (public.bb_is_admin(org_id));
create policy inv_all on public.bb_org_invites for all using (public.bb_is_admin(org_id)) with check (public.bb_is_admin(org_id));
-- Subscriptions are READ-ONLY for clients. Only the service role (webhook) can write.
create policy sub_select on public.bb_subscriptions for select using (public.bb_is_member(org_id));
create policy contact_insert on public.bb_contact_messages for insert to anon, authenticated with check (true);

do $$
declare t text;
begin
  foreach t in array array['bb_clients','bb_connections','bb_transactions','bb_reconciliations','bb_documents','bb_tasks','bb_activity','bb_anomalies','bb_journal_schedules','bb_close_items','bb_onboarding_steps','bb_usage_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (public.bb_is_member(org_id))', t||'_sel', t);
    execute format('create policy %I on public.%I for insert with check (public.bb_can_write(org_id))', t||'_ins', t);
    execute format('create policy %I on public.%I for update using (public.bb_can_write(org_id)) with check (public.bb_can_write(org_id))', t||'_upd', t);
    execute format('create policy %I on public.%I for delete using (public.bb_can_write(org_id))', t||'_del', t);
  end loop;
end $$;
-- usage events are append-only for members
drop policy if exists bb_usage_events_upd on public.bb_usage_events;
drop policy if exists bb_usage_events_del on public.bb_usage_events;

alter table public.bb_credentials enable row level security;
create policy cred_all on public.bb_credentials for all using (public.bb_is_admin(org_id) or public.bb_can_write(org_id)) with check (public.bb_can_write(org_id));

alter table public.bb_notifications enable row level security;
create policy notif_sel on public.bb_notifications for select using (public.bb_is_member(org_id) and (user_id is null or user_id = auth.uid()));
create policy notif_ins on public.bb_notifications for insert with check (public.bb_can_write(org_id));
create policy notif_upd on public.bb_notifications for update using (public.bb_is_member(org_id) and (user_id is null or user_id = auth.uid()));

-- ───────── New-user bootstrap: org + owner membership + empty subscription ─────────
create or replace function public.bb_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare o uuid; inv record; nm text;
begin
  -- This project may be shared with other apps: only act on BookBot sign-ups.
  if coalesce(new.raw_user_meta_data->>'app','') <> 'bookbot' then return new; end if;
  nm := coalesce(nullif(new.raw_user_meta_data->>'full_name',''), split_part(new.email,'@',1));
  select * into inv from public.bb_org_invites where lower(email) = lower(new.email) and status = 'pending' order by created_at limit 1;
  if found then
    insert into public.bb_org_members(org_id,user_id,role,email,full_name) values (inv.org_id,new.id,inv.role,new.email,nm);
    update public.bb_org_invites set status='accepted' where id = inv.id;
  else
    insert into public.bb_organizations(name, owner_id)
      values (coalesce(nullif(new.raw_user_meta_data->>'firm_name',''), nm || '''s Firm'), new.id) returning id into o;
    insert into public.bb_org_members(org_id,user_id,role,email,full_name) values (o,new.id,'owner',new.email,nm);
    insert into public.bb_subscriptions(org_id) values (o);
  end if;
  return new;
end $$;
drop trigger if exists bb_on_auth_user_created on auth.users;
create trigger bb_on_auth_user_created after insert on auth.users for each row execute function public.bb_handle_new_user();

-- ───────── Storage: private "documents" bucket, folder = org id ─────────
insert into storage.buckets (id, name, public) values ('bb-documents','bb-documents', false) on conflict (id) do nothing;
create policy "bb docs read" on storage.objects for select to authenticated
  using (bucket_id = 'bb-documents' and public.bb_is_member(((storage.foldername(name))[1])::uuid));
create policy "bb docs insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'bb-documents' and public.bb_can_write(((storage.foldername(name))[1])::uuid));
create policy "bb docs delete" on storage.objects for delete to authenticated
  using (bucket_id = 'bb-documents' and public.bb_can_write(((storage.foldername(name))[1])::uuid));
