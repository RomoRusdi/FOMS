-- FOMS — seed data mirroring the hi-fi mock (FOMS.dc.html, arah 1c).
-- Safe to run after 0001_init.sql. Idempotent-ish via ON CONFLICT.

-- Expense categories (PRD Module 6 defaults) --------------------------------
insert into public.expense_categories (category_name)
values
  ('Forklift'), ('Crane'), ('Trailer'), ('Dolly Heavy'), ('Dolly Medium'),
  ('Operator'), ('BBM'), ('Lashing'), ('Buruh'), ('Alat Berat'),
  ('Transport'), ('Lain-lain')
on conflict (category_name) do nothing;

-- Companies -----------------------------------------------------------------
insert into public.companies (company_name, address, phone, pic, status) values
  ('PT Samudra Biru',      'Jl. Pelabuhan No. 12, Surabaya',    '0812-1000-0001', 'Bpk. Hendra', 'Aktif'),
  ('PT Dermaga Makmur',    'Jl. Tanjung Perak No. 45, Surabaya','0812-1000-0002', 'Ibu Ratih',   'Aktif'),
  ('PT Anugrah Logistik',  'Jl. Kalimas Baru No. 8, Surabaya',  '0812-1000-0003', 'Bpk. Yusuf',  'Aktif'),
  ('PT Bahtera Jaya',      'Jl. Nilam Timur No. 21, Surabaya',  '0812-1000-0004', 'Ibu Sinta',   'Aktif')
on conflict do nothing;

-- Vessels -------------------------------------------------------------------
insert into public.vessels (vessel_name, code, owner, status) values
  ('MV Sinar Jaya',        'SJ-01', 'PT Samudra Biru',     'Aktif'),
  ('KM Bahari Nusantara',  'BN-02', 'PT Dermaga Makmur',   'Aktif'),
  ('MV Cakra Buana',       'CB-03', 'PT Anugrah Logistik', 'Aktif'),
  ('KM Teluk Intan',       'TI-04', 'PT Bahtera Jaya',     'Aktif'),
  ('MV Samudra Rezeki',    'SR-05', 'PT Samudra Biru',     'Aktif')
on conflict do nothing;

-- Receipts ------------------------------------------------------------------
insert into public.receipts
  (receipt_number, company_id, vessel_id, payment_description, payment_amount, payment_amount_words, payment_date, status)
values
  ('009/VII/26',
   (select id from public.companies where company_name = 'PT Samudra Biru'),
   (select id from public.vessels where vessel_name = 'MV Sinar Jaya'),
   'Jasa bongkar muat kargo — sewa forklift 1 shift, trailer 2 rit, dan BBM operasional.',
   2500000, 'Dua Juta Lima Ratus Ribu Rupiah', '2026-07-22', 'Lunas'),
  ('008/VII/26',
   (select id from public.companies where company_name = 'PT Dermaga Makmur'),
   (select id from public.vessels where vessel_name = 'KM Bahari Nusantara'),
   'Sewa crane dan operator untuk bongkar peti kemas 2 hari.',
   12750000, 'Dua Belas Juta Tujuh Ratus Lima Puluh Ribu Rupiah', '2026-07-21', 'Lunas'),
  ('007/VII/26',
   (select id from public.companies where company_name = 'PT Anugrah Logistik'),
   (select id from public.vessels where vessel_name = 'MV Cakra Buana'),
   'Jasa lashing dan buruh angkut muatan curah.',
   5100000, 'Lima Juta Seratus Ribu Rupiah', '2026-07-20', 'Pending'),
  ('006/VII/26',
   (select id from public.companies where company_name = 'PT Bahtera Jaya'),
   (select id from public.vessels where vessel_name = 'KM Teluk Intan'),
   'Transportasi trailer dan dolly heavy antar dermaga.',
   8900000, 'Delapan Juta Sembilan Ratus Ribu Rupiah', '2026-07-19', 'Lunas'),
  ('005/VII/26',
   (select id from public.companies where company_name = 'PT Samudra Biru'),
   (select id from public.vessels where vessel_name = 'MV Samudra Rezeki'),
   'Sewa alat berat forklift setengah hari.',
   3400000, 'Tiga Juta Empat Ratus Ribu Rupiah', '2026-07-18', 'Draft'),
  ('004/VII/26',
   (select id from public.companies where company_name = 'PT Dermaga Makmur'),
   null,
   'Paket jasa bongkar muat penuh termasuk BBM dan operator.',
   21000000, 'Dua Puluh Satu Juta Rupiah', '2026-07-17', 'Lunas')
on conflict (receipt_number) do nothing;

-- Receiving / Delivery forms (modul R/D — CBU terminal) ---------------------
-- Requires 0006_rd_forms.sql. Idempotent: forms via ON CONFLICT, lines guarded.
insert into public.rd_forms
  (form_number, form_type, receiving_info_from, receiving_info_at,
   delivery_info_from, delivery_info_at, status, notes)
values
  ('RD/001/VIII/26', 'Receiving',
   'PT Astra Daihatsu Motor', '2026-08-02 07:00+07',
   '', null, 'Final',
   'Bongkar CBU dari MV Hoegh Trove, blok yard C-3.'),
  ('RD/002/VIII/26', 'Both',
   'PT Toyota Astra Motor', '2026-08-05 06:30+07',
   'PT Kamadjaja Logistics', '2026-08-06 08:00+07', 'Draft',
   'Receiving unit CBU lalu delivery ke dealer via trailer.')
on conflict (form_number) do nothing;

do $$
declare f1 uuid; f2 uuid;
begin
  select id into f1 from public.rd_forms where form_number = 'RD/001/VIII/26';
  select id into f2 from public.rd_forms where form_number = 'RD/002/VIII/26';

  -- Seed lines only once (rd_form_lines has no natural unique key).
  if f1 is not null and not exists (
    select 1 from public.rd_form_lines where form_id in (f1, f2)
  ) then
    insert into public.rd_form_lines
      (form_id, section, sort_order, estimated_commence, actual_commence,
       cargo_owner, party_in_charge, contact_person, contact_phone, contact_email,
       qty, qty_unit, driver_cbu, operator_hh, yard_men, mechanical_equipment,
       std_hours, realisation_hours)
    values
      -- RD/001 — Receiving (2 baris)
      (f1, 'receiving', 0, '2026-08-02 07:00+07', '2026-08-02 07:25+07',
       'PT Astra Daihatsu Motor', 'PT Agility International', 'Bpk. Rudi Hartono',
       '0812-3456-7890', 'rudi.hartono@adm.co.id',
       240, 'Unit', 6, 4, 8, 'Head truck, forklift 3 ton', 8, 9.5),
      (f1, 'receiving', 1, '2026-08-02 13:00+07', '2026-08-02 13:10+07',
       'PT Isuzu Astra Motor Indonesia', 'PT Kamadjaja Logistics', 'Ibu Wulan',
       '0813-2211-0099', 'wulan@iami.co.id',
       120, 'Unit', 4, 3, 6, 'Forklift 3 ton', 5, 5),
      -- RD/002 — Receiving + Delivery
      (f2, 'receiving', 0, '2026-08-05 06:30+07', '2026-08-05 07:15+07',
       'PT Toyota Astra Motor', 'PT Yusen Logistics Indonesia', 'Bpk. Andi Pratama',
       '0821-9988-7766', 'andi.pratama@tam.co.id',
       320, 'Unit', 8, 5, 10, 'Head truck, side loader', 10, 13.5),
      (f2, 'delivery', 0, '2026-08-06 08:00+07', null,
       'PT Toyota Astra Motor', 'PT Kamadjaja Logistics', 'Bpk. Slamet',
       '0856-1122-3344', 'slamet@kamadjaja.co.id',
       320, 'Unit', 8, 4, 6, 'Car carrier trailer', 9, 0)
    ;
  end if;
end $$;
