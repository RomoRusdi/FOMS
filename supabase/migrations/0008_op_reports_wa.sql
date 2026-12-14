-- Laporan dari pesan WhatsApp (alur Laporan Oto): simpan pesan asli + data per bagian.
-- Seksi/item tetap ditulis seperti biasa; laporan lama (data null) tidak berubah.
alter table public.op_reports add column if not exists teks text not null default '';
alter table public.op_reports add column if not exists data jsonb;

notify pgrst, 'reload schema';
