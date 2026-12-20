-- Explicit privileges. Newer Supabase projects no longer grant new public tables to API roles automatically;
-- without these, every query fails with "permission denied" before RLS is even evaluated. Safe to re-run.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.bb_organizations, public.bb_org_members, public.bb_org_invites, public.bb_clients, public.bb_connections,
  public.bb_transactions, public.bb_reconciliations, public.bb_documents, public.bb_tasks, public.bb_credentials,
  public.bb_activity, public.bb_anomalies, public.bb_journal_schedules, public.bb_close_items, public.bb_onboarding_steps,
  public.bb_notifications, public.bb_usage_events
  to authenticated;
-- RLS still decides which rows; subscriptions stay read-only for clients (no write policy exists).
grant select on public.bb_subscriptions to authenticated;
grant insert on public.bb_contact_messages to anon, authenticated;
grant all on public.bb_subscriptions, public.bb_contact_messages to service_role;
grant execute on function public.bb_is_member(uuid), public.bb_is_admin(uuid), public.bb_can_write(uuid) to anon, authenticated;
grant execute on function public.bb_set_my_name(text) to authenticated;
