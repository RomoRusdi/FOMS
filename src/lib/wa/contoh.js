/* Contoh: pesan WhatsApp asli + hasil rapi yang diharapkan dari AI.
 * Dipakai tombol "Coba contoh" (tanpa API key) dan untuk pengujian. */
const TEKS = `Kegiatan PT JAP “ Delivery “  Ex .Mv Apollo Firs
Selasa 24 11 2026
Spk Forklift = 15 ton
Operatoer = 400.000
bbm.         = 250.000
Rabu 25 11 2026
Spk Forklift = 15 ton ( 2 Shift )
operator = 800.000
bbm.       = 250.000
Kamis 26 11 2026
Spk Forklift = 15 ton
Operator = 400,000
bbm.       = 100.000
etool = 100
Kegiatan PT JAP
Ex .Mv Genesis V.Nx 97
Minggu 29 11 2026
Spk Forklift = 15 ton
Operatoer = 400.000
bbm.         = 250.000
Minggu 29 11 2026
Spk Forklift = 10 ton ( 2 Shift )
operator = 600.000
bbm.       = 250.000
etool = 50.000
*KEGIATAN DI APS*
SELASA 24 11 2026
Spk Forklift = 10 ton
Operator = 300.000
Ket : Reiciving Blade D8
Kamis 27 11 2026
Spk forklift = 10 ton
Operator = 300.000
bbm.       = 250.000
Ket : Kegiatan MV. WORLD SPIRIT V.349
Sabtu 29 11 2026
spk Forklfit = 5 ton
operator = 200.000
Ket =
     - Receiving bambang djaya
Selasa 01 12 2026
Spk Forklift =  10 t ( 2 shift )
operatorr = 600.000
Bbm         = 250.000
ket         = Mv .Nocc Pasific
Selasa 01 12 2026
Spk Forklift = 15 t ( 2 Shift )
operator = 800.000
bbm.       = 250.000
ket.         = Mv.Nocc Pasific
etool = 150.000
biaya alat mekanik mv World spirit v 339
trailer 1 Rit = 450
doly 15 rit = 3000
doly medium 2 rit  = 700
biaya alat mekanik Mv. Nocc pasific

* Trailer 8 rit = 3.600
* Doly heavy 2 rit = 1800

refund jap
3 shift x 325 = 975  ( kpl apolo )
4 shift x 325 = 1300 ( delivery apolo )
2 shift x 325 = 650 ( genesis )
2 shift x 240 = 480 ( genesis )
biaya alat mekanik PT aps Mv. Astral ace voy 442
doly 17 Rit = 3400
trailer 4 Rit = 1800
biaya alat mekanik mv genesis v 97
trailer 8 rit = 3600
filter oli  & filter solar tronton = 370`;

const kosong = { tanggal: "", hari: "", kapasitas: "", shift: 0, keterangan: "", qty: 0, satuan: "" };
const fk = (tanggal, hari, kapasitas, shift, jenis, jumlah, keterangan = "") =>
  ({ ...kosong, jenis, tanggal, hari, kapasitas, shift, jumlah, keterangan });
const qt = (jenis, keterangan, qty, satuan, jumlah) => ({ ...kosong, jenis, keterangan, qty, satuan, jumlah });

const DATA = {
  bagian: [
    { kategori: "forklift_jap", lokasi_pihak: "JAP", kapal: "MV Apollo First", kegiatan: "Delivery", unit: "", items: [
      fk("2026-11-24", "Selasa", "15 ton", 1, "operator", 400000),
      fk("2026-11-24", "Selasa", "15 ton", 1, "bbm", 250000),
      fk("2026-11-25", "Rabu", "15 ton", 2, "operator", 800000),
      fk("2026-11-25", "Rabu", "15 ton", 2, "bbm", 250000),
      fk("2026-11-26", "Kamis", "15 ton", 1, "operator", 400000),
      fk("2026-11-26", "Kamis", "15 ton", 1, "bbm", 100000),
      fk("2026-11-26", "Kamis", "", 0, "etoll", 100000),
    ] },
    { kategori: "forklift_jap", lokasi_pihak: "JAP", kapal: "MV Genesis V.Nx 97", kegiatan: "", unit: "", items: [
      fk("2026-11-29", "Minggu", "15 ton", 1, "operator", 400000),
      fk("2026-11-29", "Minggu", "15 ton", 1, "bbm", 250000),
      fk("2026-11-29", "Minggu", "10 ton", 2, "operator", 600000),
      fk("2026-11-29", "Minggu", "10 ton", 2, "bbm", 250000),
      fk("2026-11-29", "Minggu", "", 0, "etoll", 50000),
    ] },
    { kategori: "forklift_aps", lokasi_pihak: "APS", kapal: "", kegiatan: "", unit: "", items: [
      fk("2026-11-24", "Selasa", "10 ton", 1, "operator", 300000, "Receiving Blade D8"),
      fk("2026-11-27", "Kamis", "10 ton", 1, "operator", 300000, "Kegiatan MV World Spirit V.349"),
      fk("2026-11-27", "Kamis", "10 ton", 1, "bbm", 250000),
      fk("2026-11-29", "Sabtu", "5 ton", 1, "operator", 200000, "Receiving Bambang Djaya"),
      fk("2026-12-01", "Selasa", "10 ton", 2, "operator", 600000, "Kegiatan MV Nocc Pacific"),
      fk("2026-12-01", "Selasa", "10 ton", 2, "bbm", 250000),
      fk("2026-12-01", "Selasa", "15 ton", 2, "operator", 800000, "Kegiatan MV Nocc Pacific"),
      fk("2026-12-01", "Selasa", "15 ton", 2, "bbm", 250000),
      fk("2026-12-01", "Selasa", "", 0, "etoll", 150000),
    ] },
    { kategori: "alat_mekanik", lokasi_pihak: "", kapal: "MV World Spirit V.339", kegiatan: "", unit: "", items: [
      qt("alat", "Trailer", 1, "Rit", 450000),
      qt("alat", "Dolly", 15, "Rit", 3000000),
      qt("alat", "Dolly medium", 2, "Rit", 700000),
    ] },
    { kategori: "alat_mekanik", lokasi_pihak: "", kapal: "MV Nocc Pacific", kegiatan: "", unit: "", items: [
      qt("alat", "Trailer", 8, "Rit", 3600000),
      qt("alat", "Dolly heavy", 2, "Rit", 1800000),
    ] },
    { kategori: "refund", lokasi_pihak: "JAP", kapal: "", kegiatan: "", unit: "", items: [
      qt("refund", "kapal MV Apollo First", 3, "Shift", 975000),
      qt("refund", "delivery MV Apollo First", 4, "Shift", 1300000),
      qt("refund", "MV Genesis", 2, "Shift", 650000),
      qt("refund", "MV Genesis", 2, "Shift", 480000),
    ] },
    { kategori: "alat_mekanik", lokasi_pihak: "PT APS", kapal: "MV Astral Ace Voy 442", kegiatan: "", unit: "", items: [
      qt("alat", "Dolly", 17, "Rit", 3400000),
      qt("alat", "Trailer", 4, "Rit", 1800000),
    ] },
    { kategori: "alat_mekanik", lokasi_pihak: "", kapal: "MV Genesis V.97", kegiatan: "", unit: "", items: [
      qt("alat", "Trailer", 8, "Rit", 3600000),
    ] },
    { kategori: "perbaikan_unit", lokasi_pihak: "", kapal: "", kegiatan: "", unit: "Tronton", items: [
      qt("perbaikan", "Filter oli & filter solar tronton", 0, "", 370000),
    ] },
  ],
  catatan_ai: [],
};

const api = { TEKS, DATA };
export default api;
