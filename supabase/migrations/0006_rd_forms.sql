-- FOMS — Receiving / Delivery Form module (PRD §7).
-- Two tables: rd_forms (kepala) + rd_form_lines (baris entri, per section).
-- Follows existing patterns: set_updated_at() trigger, RLS "authenticated full
-- access", a joined view with (security_invoker = on), and a next_*_seq() fn.
-- Idempotent — safe to run once even if partially applied.

-- rd_forms (kepala form) ----------------------------------------------------
create table if not exists public.rd_forms (
  id uuid primary key default gen_random_uuid(),
  form_number text not null unique,
  form_type text not null default 'Receiving'
    check (form_type in ('Receiving','Delivery','Both')),
  receiving_info_from text not null default '',
  receiving_info_at timestamptz,
  delivery_info_from text not null default '',
  delivery_info_at timestamptz,
  status text not null default 'Draft' check (status in ('Draft','Final')),
  notes text not null default '',
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- rd_form_lines (baris tabel; struktur identik untuk receiving & delivery) ---
create table if not exists public.rd_form_lines (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.rd_forms (id) on delete cascade,
  section text not null check (section in ('receiving','delivery')),
  sort_order int not null default 0,
  estimated_commence timestamptz,
  actual_commence timestamptz,
  cargo_owner text not null default '',
  party_in_charge text not null default '',
  contact_person text not null default '',
  contact_phone text not null default '',
  contact_email text not null default '',
  qty numeric(12,2) not null default 0,
  qty_unit text not null default 'Unit' check (qty_unit in ('Unit','Parts')),
  driver_cbu int not null default 0,
  operator_hh int not null default 0,
  yard_men int not null default 0,
  mechanical_equipment text not null default '',
  std_hours numeric(6,2) not null default 0,
  realisation_hours numeric(6,2) not null default 0,
  -- turunan (tidak ada di Excel) — dipakai untuk kolom Selisih & rekap.
  variance_hours numeric(6,2)
    generated always as (realisation_hours - std_hours) stored,
  created_at timestamptz not null default now()
);

-- Indexes -------------------------------------------------------------------
create index if not exists rd_form_lines_form_section_idx
  on public.rd_form_lines (form_id, section, sort_order);
create index if not exists rd_forms_created_at_idx
  on public.rd_forms (created_at desc);
create index if not exists rd_forms_status_idx
  on public.rd_forms (status);

-- updated_at trigger (fungsi set_updated_at() sudah ada di 0001_init.sql) ----
drop trigger if exists rd_forms_set_updated_at on public.rd_forms;
create trigger rd_forms_set_updated_at before update on public.rd_forms
  for each row execute function set_updated_at();

-- rd_forms_view: form + agregat baris (untuk daftar & rekap) -----------------
create or replace view public.rd_forms_view
with (security_invoker = on) as
select
  f.*,
  coalesce(l.line_count, 0) as line_count,
  coalesce(l.total_qty, 0) as total_qty,
  coalesce(l.total_std_hours, 0) as total_std_hours,
  coalesce(l.total_realisation_hours, 0) as total_realisation_hours,
  coalesce(l.total_variance_hours, 0) as total_variance_hours,
  -- Cargo owner utama (baris pertama) untuk label ringkas di daftar.
  (
    select pl.cargo_owner
    from public.rd_form_lines pl
    where pl.form_id = f.id and pl.cargo_owner <> ''
    order by pl.section, pl.sort_order
    limit 1
  ) as primary_cargo_owner
from public.rd_forms f
left join (
  select
    form_id,
    count(*) as line_count,
    sum(qty) as total_qty,
    sum(std_hours) as total_std_hours,
    sum(realisation_hours) as total_realisation_hours,
    sum(variance_hours) as total_variance_hours
  from public.rd_form_lines
  group by form_id
) l on l.form_id = f.id;

-- Next R/D sequence for a given year (pola next_receipt_seq).
-- Nomor default = "RD/{seq3}/{roman}/{yy}", jadi urutan ada di segmen ke-2.
-- Berbasis created_at (nomor digenerate saat form dibuat).
create or replace function public.next_rd_seq(p_year int)
returns int language sql stable as $$
  select coalesce(
    max(nullif(regexp_replace(split_part(form_number, '/', 2), '\D', '', 'g'), '')::int),
    0
  )::int + 1
  from public.rd_forms
  where extract(year from created_at) = p_year;
$$;

-- app_settings: pola nomor R/D (kosong → default di kode) --------------------
alter table public.app_settings
  add column if not exists rd_pattern text not null default '';

-- Row Level Security (single-role: authenticated full access) ----------------
alter table public.rd_forms enable row level security;
alter table public.rd_form_lines enable row level security;

do $$
declare t text;
begin
  foreach t in array array['rd_forms','rd_form_lines'] loop
    execute format(
      'drop policy if exists "authenticated full access" on public.%I;', t);
    execute format(
      'create policy "authenticated full access" on public.%I
         for all to authenticated using (true) with check (true);', t);
  end loop;
end $$;

grant select on public.rd_forms_view to authenticated;

-- Reload PostgREST schema cache so new tables/columns are visible immediately.
notify pgrst, 'reload schema';
