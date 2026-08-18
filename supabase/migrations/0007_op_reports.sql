-- FOMS — Laporan Biaya Operasional (operational cost report).
-- Header + named sections + line items, each section with a subtotal and a
-- grand total. Exported to Excel. Follows existing patterns (set_updated_at
-- trigger, RLS "authenticated full access", security_invoker view).

create table if not exists public.op_reports (
  id uuid primary key default gen_random_uuid(),
  company_name text not null default '',
  period_label text not null default '',
  title text not null default 'Laporan Biaya Operasional',
  notes text not null default '',
  status text not null default 'Draft' check (status in ('Draft','Final')),
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.op_report_sections (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.op_reports (id) on delete cascade,
  title text not null default '',
  subtotal_label text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.op_report_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.op_report_sections (id) on delete cascade,
  description text not null default '',
  qty numeric(12,2),
  unit text not null default '',
  unit_price bigint,
  amount bigint not null default 0, -- rupiah, integer (no cents)
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists op_report_sections_report_idx
  on public.op_report_sections (report_id, sort_order);
create index if not exists op_report_items_section_idx
  on public.op_report_items (section_id, sort_order);
create index if not exists op_reports_created_at_idx
  on public.op_reports (created_at desc);
create index if not exists op_reports_status_idx on public.op_reports (status);

drop trigger if exists op_reports_set_updated_at on public.op_reports;
create trigger op_reports_set_updated_at before update on public.op_reports
  for each row execute function set_updated_at();

-- op_reports_view: report + grand total + section/item counts.
create or replace view public.op_reports_view
with (security_invoker = on) as
select
  r.*,
  coalesce(agg.grand_total, 0) as grand_total,
  coalesce(agg.item_count, 0) as item_count,
  coalesce(sc.section_count, 0) as section_count
from public.op_reports r
left join (
  select s.report_id,
    sum(i.amount) as grand_total,
    count(i.*) as item_count
  from public.op_report_sections s
  join public.op_report_items i on i.section_id = s.id
  group by s.report_id
) agg on agg.report_id = r.id
left join (
  select report_id, count(*) as section_count
  from public.op_report_sections
  group by report_id
) sc on sc.report_id = r.id;

alter table public.op_reports enable row level security;
alter table public.op_report_sections enable row level security;
alter table public.op_report_items enable row level security;

do $$
declare t text;
begin
  foreach t in array array['op_reports','op_report_sections','op_report_items'] loop
    execute format(
      'drop policy if exists "authenticated full access" on public.%I;', t);
    execute format(
      'create policy "authenticated full access" on public.%I
         for all to authenticated using (true) with check (true);', t);
  end loop;
end $$;

grant select on public.op_reports_view to authenticated;

notify pgrst, 'reload schema';
