# PRD — Modul Receiving / Delivery Form (FOMS)

**Repo:** `RomoRusdi/FOMS` · **Versi:** 1.0 (draft) · **Tanggal:** 11 Agustus 2026
**Status:** menunggu konfirmasi bos atas *Open Questions* di §12

---

## 1. Latar belakang

Bos mengirim file `R_D Form.xlsx` (kop **PT. ANUGRAH PERMATA SAMUDRA**) dengan permintaan:

> "untuk form receiving delivery" — "bikinkan ini biar bp bisa isi lwt hape"

Artinya kebutuhan intinya **bukan** sekadar memindahkan tabel Excel ke web. Kebutuhannya adalah: **form operasional terminal/yard CBU yang bisa diisi dari HP di lapangan**, lalu hasilnya bisa dicetak/dikirim dalam format yang sama persis dengan Excel yang sudah biasa dipakai.

Ini penting karena bentuk Excel-nya adalah tabel **13 kolom** — mustahil diisi dari layar 380px kalau dipindahkan apa adanya. Jadi: **input mobile-first (form berkartu), output tetap format tabel lebar (PDF landscape).**

## 2. Tujuan & non-tujuan

**Tujuan**
1. Petugas/bos bisa membuat, mengisi, dan menyimpan R/D Form penuh dari HP dalam < 3 menit per entri.
2. Data tersimpan terstruktur di database (bukan file), sehingga bisa direkap dan dicari.
3. Hasilnya bisa di-*export* PDF yang meniru layout Excel asli, dan dibagikan lewat WhatsApp langsung dari HP.
4. Terlihat selisih **STD (Hr) vs Realisation (Hr)** — ini satu-satunya angka di form yang bersifat *performance*, dan paling berguna untuk laporan.

**Non-tujuan (v1)**
- Bukan sistem approval berjenjang. Cukup status Draft → Final.
- Bukan integrasi ke sistem pelabuhan/bea cukai.
- Tidak ada perhitungan otomatis STD dari qty × manpower (belum ada rumusnya di Excel).
- Tidak menggantikan modul Kwitansi; ini modul terpisah yang berdampingan.

## 3. Pengguna

| Peran | Kebutuhan | Perangkat utama |
|---|---|---|
| Bos / manajemen | Mengisi & meninjau form, kirim ke pihak lain | **HP (Android/iOS)** |
| Admin operasional | Melengkapi actual commence & realisation, rekap | Desktop + HP |
| Pihak eksternal (cargo owner, forwarder/PPJK) | Hanya menerima hasil PDF via WA/email | — |

Sistem saat ini bersifat single-role (`authenticated full access`). **v1 tetap single-role** — jangan tambah kompleksitas RBAC dulu.

## 4. Pemetaan field: Excel → aplikasi

### 4.1 Bagian kepala (`rd_forms`)

| Sel Excel | Label | Kolom DB | Tipe | Wajib |
|---|---|---|---|---|
| C5 | PT. ANUGRAH PERMATA SAMUDRA | *(dari `app_settings.company_name`)* | — | — |
| B12 | Receiving / Delivery Form | *(judul statis)* | — | — |
| — | Nomor form (baru) | `form_number` | text unique | ✅ auto |
| B14 | Receiving info from | `receiving_info_from` | text | jika ada section receiving |
| D14/E14 | Date/hr | `receiving_info_at` | timestamptz | jika ada section receiving |
| B15 | Delivery info from | `delivery_info_from` | text | jika ada section delivery |
| D15/E15 | Date/hr | `delivery_info_at` | timestamptz | jika ada section delivery |
| — | Status | `status` | `Draft` \| `Final` | ✅ |
| — | Catatan | `notes` | text | — |

### 4.2 Baris tabel (`rd_form_lines`) — struktur identik untuk kedua section

Baris 19 = header tabel Receiving, baris 28 = header tabel Delivery. Kolomnya **sama persis** kecuali kolom Qty.

| # | Header Excel | Kolom DB | Tipe | Catatan |
|---|---|---|---|---|
| — | *(section)* | `section` | `receiving` \| `delivery` | penentu tabel mana |
| 1 | Estimated Commence Receiving (Date/hr) | `estimated_commence` | timestamptz | label mengikuti section |
| 2 | Actual Commence Receiving (Date/Hr) | `actual_commence` | timestamptz | boleh kosong saat Draft |
| 3 | Nominated Cargo Owner | `cargo_owner` | text | combobox + riwayat |
| 4 | Nominated Party In Charge (Forwarder/Importir/PPJK) | `party_in_charge` | text | combobox + riwayat |
| 5 | Contact Person | `contact_person` | text | |
| 6 | Tlp./ Email | `contact_phone` + `contact_email` | text, text | **dipecah 2 kolom** agar bisa tap-to-call & tap-to-mail; digabung `" / "` saat export |
| 7 | Qty Receiving/Delivery (Unit/Parts) | `qty` + `qty_unit` | numeric, `Unit`\|`Parts` | header PDF ikut section |
| 8 | Driver CBU (Men) | `driver_cbu` | int | stepper −/+ |
| 9 | Operator HH (Men) | `operator_hh` | int | stepper −/+ |
| 10 | Yard men (Parts) | `yard_men` | int | stepper −/+ |
| 11 | Mechanical Equipment | `mechanical_equipment` | text | combobox + riwayat |
| 12 | STD (Hr) | `std_hours` | numeric(6,2) | |
| 13 | Realisation (Hr) | `realisation_hours` | numeric(6,2) | |
| — | *(baru, turunan)* | `variance_hours` | generated: `realisation − std` | tidak ada di Excel, tampil di app saja |

**Temuan pada file sumber (perlu dikonfirmasi ke bos):** header tabel kedua (baris 28) masih tertulis *"Estimated/Actual Commence **Receiving**"* padahal itu tabel Delivery — kemungkinan besar salah salin di Excel. Aplikasi akan menampilkan **"Commence Delivery"** untuk section delivery. Lihat §12.

### 4.3 Desain tabel (penyesuaian dari Excel)

Excel-nya 13 kolom datar tanpa hierarki — semua header sejajar, sehingga mata harus membaca 13 judul panjang satu per satu untuk tahu kolom mana yang mana. Padahal isinya sebenarnya cuma **lima hal**: kapan, siapa, berapa banyak, berapa orang/alat, berapa jam.

Maka tabel di aplikasi memakai **header dua tingkat**: baris atas grup, baris bawah kolom.

| Grup | Kolom | Rata | Lebar PDF |
|---|---|---|---|
| — | No. | tengah | 3% |
| **Jadwal** | Estimated commence | kiri | 8% |
| | Actual commence | kiri | 8% |
| **Pihak** | Nominated cargo owner | kiri | 11% |
| | Nominated party in charge | kiri | 12,5% |
| | Contact person | kiri | 8% |
| | Tlp. / Email | kiri | 11% |
| **Muatan** | Qty (Unit/Parts) | kanan | 6% |
| **Tenaga & alat** | Driver CBU (Men) | tengah | 5% |
| | Operator HH (Men) | tengah | 5% |
| | Yard men | tengah | 5% |
| | Mechanical equipment | kiri | 8,5% |
| **Waktu (Hr)** | STD | kanan | 4,5% |
| | Realisation | kanan | 4,5% |
| | Selisih | kanan | *(app saja)* |

Tiga penyesuaian, dan alasannya:

1. **Kolom `No.`** — Excel tidak punya nomor baris. Begitu satu form berisi 6–8 entri, tidak ada cara menyebut baris tertentu saat diskusi di telepon ("yang baris ketiga itu…"). Murah, langsung berguna.
2. **Kolom `Selisih` (Realisation − STD)** — satu-satunya angka *performance* di form ini, tapi di Excel harus dihitung di kepala. Di app ditampilkan dengan warna: netral bila ≤ STD, `text-brand` (vermillion) bila melebihi. **Tidak masuk badan tabel PDF** agar bentuk cetaknya tetap identik dengan yang bos kenal — cukup muncul di baris total.
3. **Baris total** di bawah setiap tabel: jumlah Qty, Driver CBU, Operator HH, Yard men, STD, Realisation, dan Selisih. Excel tidak punya ini; padahal itu angka pertama yang dicari saat merekap.

Label header dipendekkan (`Estimated commence`, bukan `Estimated Commence Receiving (Date/hr)`) karena konteks Receiving/Delivery sudah dibawa oleh judul tabel di atasnya. Di PDF, judul tabel ditulis eksplisit: **"Tabel Receiving"** / **"Tabel Delivery"**.

### 4.4 Prioritas kolom per lebar layar

Tabel penuh hanya untuk layar lebar. Di bawah itu kolom dilepas berdasarkan prioritas, bukan dipotong urut dari kanan.

| Tingkat | Lebar | Yang ditampilkan |
|---|---|---|
| **P1** | < 768px | Bukan tabel sama sekali — **kartu**: cargo owner (judul), estimated commence, Qty, dan Selisih sebagai badge |
| **P2** | ≥ 768px | Tabel ringkas 8 kolom: No., Est. commence, Act. commence, Cargo owner, Party in charge, Qty, STD, Realisation, Selisih |
| **P3** | ≥ 1280px | Tabel penuh 15 kolom dengan header grup |

Kontak, jumlah tenaga kerja, dan mechanical equipment adalah data yang **diisi sekali lalu jarang dibaca ulang** — itu sebabnya mereka yang pertama dilepas. Di kartu mobile, detail lengkap muncul saat kartu di-tap.

## 5. Alur pengguna (mobile-first)

Alur utama, dari FAB di bottom bar:

1. **Buat form** → pilih jenis: `Receiving` · `Delivery` · `Keduanya`.
2. **Isi kepala form** — 1 layar pendek: info from + date/hr (default: sekarang).
3. **Tambah entri** — tombol "+ Tambah baris". Membuka *bottom sheet* berisi 4 grup field:
   - **Jadwal** — Estimated commence, Actual commence
   - **Pihak** — Cargo owner, Party in charge, Contact person, Tlp, Email
   - **Volume & tenaga** — Qty + satuan, Driver CBU, Operator HH, Yard men, Mechanical equipment
   - **Waktu kerja** — STD (Hr), Realisation (Hr) → selisih tampil otomatis
4. Entri tersimpan sebagai **kartu ringkas** di daftar (cargo owner + qty + jam). Bisa di-tap untuk edit, geser untuk hapus.
5. **Simpan sebagai Draft** kapan saja, atau **Finalkan**.
6. Dari halaman detail: **Unduh PDF** / **Bagikan** (share sheet native → WhatsApp).

**Prinsip UX yang tidak boleh dilanggar:**
- Tidak ada tabel horizontal-scroll di mobile. Ikuti tingkat P1/P2/P3 di §4.4 — kartu di bawah 768px, tabel ringkas di tablet, tabel penuh di ≥ 1280px.
- Autosave draft ke `localStorage` per form — sinyal di yard sering putus.
- Field angka manpower pakai **stepper**, bukan keyboard numerik penuh.
- Field datetime pakai `<input type="datetime-local">` native (paling cepat di HP).
- Tombol aksi utama minimal 44px, berada di *sticky footer*.

## 6. Layar & rute

Mengikuti konvensi rute berbahasa Indonesia yang sudah ada (`/kwitansi`, `/laporan`, `/master`).

| Layar | Rute | Isi |
|---|---|---|
| Daftar R/D Form | `/rd` | Filter (cari, jenis, status, periode), daftar kartu (mobile) / tabel (desktop), pagination server-side |
| Buat form | `/rd/baru` | Form + daftar entri + sticky action bar |
| Detail / edit | `/rd/[id]` | Tampilan lengkap + aksi PDF/bagikan/edit/hapus |

**Dampak ke navigasi yang sudah ada:** bottom tab bar sekarang berisi 4 tab + FAB. Menambah tab ke-5 membuatnya sempit. Rekomendasi:

- Tab menjadi: `RINGKAS` · `KWITANSI` · `R/D` · `LAPORAN`
- `MASTER` pindah ke dropdown user (sudah ada `Pengaturan` di sana)
- FAB menjadi **kontekstual**: di `/rd*` mengarah ke `/rd/baru`, selain itu ke `/kwitansi/baru`
- Top-nav desktop (`masthead.tsx`) tetap menampilkan semua item termasuk MASTER

## 7. Skema database

Migration baru: `supabase/migrations/0006_rd_forms.sql`. Mengikuti pola migration yang sudah ada (trigger `set_updated_at`, RLS `authenticated full access`, view join untuk pembacaan).

```sql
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
  variance_hours numeric(6,2)
    generated always as (realisation_hours - std_hours) stored,
  created_at timestamptz not null default now()
);
```

Ditambah: index (`form_id, section, sort_order`; `rd_forms.created_at desc`; `rd_forms.status`), trigger `updated_at`, view `rd_forms_view` (form + agregat: jumlah baris, total qty, total STD, total realisation, total variance), fungsi `next_rd_seq(p_year int)` mengikuti pola `next_receipt_seq`, dan policy RLS yang sama.

**Penomoran:** `RD/{seq3}/{roman}/{yy}` → `RD/007/VIII/26`. Reuse mekanisme `src/lib/receipt-number.ts`, tambahkan pola ke `app_settings` (`rd_pattern`).

## 8. Export

| Format | Cara | Prioritas |
|---|---|---|
| **PDF** | `@react-pdf/renderer`, **A4 landscape**, meniru layout Excel: kop perusahaan → judul → 2 baris info → tabel Receiving → tabel Delivery. Header dua tingkat + kolom `No.` + baris total sesuai §4.3; lebar kolom eksplisit dalam persen. Urutan dan makna 13 kolom asli **tidak berubah**. Font Helvetica 7pt untuk badan tabel, 6,5pt bold untuk header. | P0 |
| **Bagikan (WA)** | `navigator.share({ files })` dengan fallback download — **wajib reuse pola `isIOS()` + `preloadPdf()` di `src/lib/pdf/actions.ts`**, karena Safari mengabaikan `<a download>` untuk blob URL. | P0 |
| **Excel** | Stub bertoast dulu, seperti export Word/Excel di modul kwitansi. | P2 |

Nama file: `RD-007-VIII-26.pdf`.

## 9. Validasi (Zod, di `src/lib/validators.ts`)

- `form_type` wajib; section yang dipilih **harus punya minimal 1 baris**.
- Baris: `cargo_owner` wajib; `estimated_commence` wajib; sisanya opsional.
- `actual_commence` ≥ `estimated_commence` − 24 jam (toleransi salah input) — kalau lebih awal, tampilkan peringatan lunak, bukan blokir.
- Angka manpower: integer ≥ 0, ≤ 999.
- `qty` > 0 saat status `Final`; boleh 0 saat `Draft`.
- Email: format valid bila diisi. Telepon: bebas (banyak format +62/08).
- Pesan error **berbahasa Indonesia**, konsisten dengan `receiptSchema` yang sudah ada.

## 10. Acceptance criteria

1. Di viewport 380px, satu entri lengkap bisa diisi tanpa scroll horizontal sama sekali.
2. Form dengan 2 section × 3 baris tersimpan utuh dan muncul kembali persis saat dibuka ulang.
3. PDF berisi kop, judul, kedua baris info, dan kedua tabel dengan urutan 13 kolom **persis seperti Excel**, ditambah kolom `No.` dan baris total. Tidak ada teks terpotong atau kolom melewati batas halaman A4 landscape.
4. Tabel beralih bentuk dengan benar di tiga titik: 380px (kartu), 768px (8 kolom), 1280px (15 kolom + header grup).
5. Baris total menjumlahkan Qty, ketiga kolom tenaga kerja, STD, Realisation, dan Selisih dengan benar.
6. Tombol "Bagikan" di iPhone memunculkan share sheet native; di Android/desktop mengunduh file.
7. Mode DEMO (tanpa env Supabase) tetap jalan: `/rd` menampilkan data contoh, simpan mengembalikan `{ ok: true, demo: true }`.
8. Draft yang belum disimpan tetap ada setelah browser di-refresh.
9. `npm run build`, `npm run lint`, dan `npx tsc --noEmit` bersih.

## 11. Fase pengerjaan

| Fase | Isi | Estimasi |
|---|---|---|
| **F1 — Fondasi** | Migration + seed, `types.ts`, `validators.ts`, `lib/data/rd-forms.ts` (+ fallback mock), penomoran | 1–2 hari |
| **F2 — UI inti** | `/rd`, `/rd/baru`, `/rd/[id]`, bottom sheet entri, navigasi & FAB kontekstual | 2–3 hari |
| **F3 — Export** | `lib/pdf/rd-form-pdf.tsx` + aksi unduh/bagikan | 1 hari |
| **F4 — Polish** | Autosave draft, combobox riwayat, filter & rekap variance di `/laporan` | 1–2 hari |

Kirim F1–F3 ke bos dulu sebagai *demo* — itu sudah menjawab permintaan "biar bisa isi lewat hape".

## 12. Open questions (tanyakan ke bos sebelum F2)

1. **Header tabel kedua** tertulis "Commence Receiving" padahal itu tabel Delivery — konfirmasi ini typo dan boleh dibetulkan jadi "Commence Delivery"?
2. **"Yard men (Parts)"** — apakah satuannya orang (Men) seperti dua kolom sebelumnya, atau memang jumlah parts?
3. Satu form = **satu kejadian** (satu kapal/satu hari), atau rekap harian berisi banyak kejadian?
4. **STD (Hr)** diisi manual, atau ada tabel standar per qty/jenis kargo yang bisa dibuat master data?
5. Apakah **Cargo Owner** dan **Party In Charge** perlu jadi master data (bisa dipilih), atau cukup ketik bebas dengan saran dari riwayat?
6. Perlu **tanda tangan** (nama penanggung jawab / TTD digital) di bagian bawah PDF? Excel-nya tidak punya, tapi dokumen serah-terima biasanya perlu.
7. Kop PDF pakai **PT. ANUGRAH PERMATA SAMUDRA** — apakah ini menggantikan identitas perusahaan di FOMS, atau FOMS memang multi-PT dan kop diambil per form?

> Poin 7 paling penting: README FOMS menyebut "PT Kecap", sedangkan form ini milik PT lain. Kalau FOMS akan dipakai lintas PT, itu keputusan arsitektur yang harus diambil sekarang, bukan nanti.
