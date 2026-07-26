-- FOMS — per-kwitansi signer name (editable on the Buat Kwitansi page).
-- Idempotent — safe to run once. Run after 0004_kwitansi_account.sql.

alter table public.receipts
  add column if not exists signer_name text not null default '';

-- Recreate the joined view so it picks up the new column.
drop view if exists public.receipts_view;
create view public.receipts_view
with (security_invoker = on) as
select
  r.*,
  c.company_name,
  v.vessel_name
from public.receipts r
left join public.companies c on c.id = r.company_id
left join public.vessels v on v.id = r.vessel_id;

grant select on public.receipts_view to authenticated;

notify pgrst, 'reload schema';
