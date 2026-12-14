/*
 * Inti aplikasi: aturan format "Laporan Biaya Operasional".
 * Dipakai oleh aplikasi (src/App.jsx) dan pengujian Node (test/uji.js).
 *
 * Bentuk data laporan:
 * {
 *   perusahaan: "PT FAZ",
 *   periode: "" (kosong = dihitung otomatis dari tanggal),
 *   bagian: [{
 *     kategori: "forklift_aps" | "forklift_jap" | "refund" | "perbaikan_unit" | "alat_mekanik",
 *     lokasi_pihak, kapal, kegiatan, unit,
 *     items: [{ jenis, tanggal, hari, kapasitas, shift, keterangan, qty, satuan, jumlah }]
 *   }]
 * }
 */

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
  "Agustus", "September", "Oktober", "November", "Desember"];
const BULAN3 = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const URUTAN = ["forklift_aps", "forklift_jap", "refund", "perbaikan_unit", "alat_mekanik"];
const DASH = "—"; // —
const NDASH = "–"; // –

const NAMA_KATEGORI = {
  forklift_aps: "Forklift di APS",
  forklift_jap: "Forklift di JAP",
  refund: "Refund",
  perbaikan_unit: "Perbaikan unit",
  alat_mekanik: "Alat mekanik / trucking",
};

// Warna persis seperti file contoh.
const WARNA = {
  judul: "FF1F3864",
  kolom: "FF2E5496",
  garis: "FFB4C6E7",
  forklift_aps: { header: "FFC55A11", isi: "FFFCE4D6", subtotal: "FFFCE4D6" },
  forklift_jap: { header: "FF2E5496", isi: "FFBDD7EE", subtotal: "FFBDD7EE" },
  refund: { header: "FF548235", isi: "FFE2EFDA", subtotal: "FFC6E0B4" },
  perbaikan_unit: { header: "FF7030A0", isi: "FFE4DFEC", subtotal: "FFCCC0DA" },
  alat_mekanik: { header: "FF31859B", isi: "FFDAEEF3", subtotal: "FFDAEEF3" },
};
const LEGENDA = {
  forklift_aps: "oranye = kegiatan di APS",
  forklift_jap: "biru = kegiatan di JAP",
  refund: "hijau = refund",
  perbaikan_unit: "ungu = perbaikan unit",
  alat_mekanik: "biru toska = alat mekanik / trucking",
};
const RUPIAH = "[$Rp-421]\\ #,##0";

// ---------- util tanggal ----------
function parseTgl(s) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || "").trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d, t: dt.getTime(), dow: dt.getUTCDay() };
}
function hariSebenarnya(tgl) {
  const p = parseTgl(tgl);
  return p ? HARI[p.dow] : "";
}
function tglPendek(tgl) {
  const p = parseTgl(tgl);
  return p ? `${p.d} ${BULAN3[p.m - 1]} ${p.y}` : "";
}
function rapikanHari(h) {
  const s = String(h || "").trim().toLowerCase();
  if (!s) return "";
  if (s === "jum'at" || s === "jumat") return "Jumat";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function hitungPeriode(laporan) {
  const semua = [];
  for (const b of laporan.bagian || []) for (const it of b.items || []) {
    const p = parseTgl(it.tanggal);
    if (p) semua.push(p);
  }
  if (!semua.length) return null;
  semua.sort((a, b) => a.t - b.t);
  return { awal: semua[0], akhir: semua[semua.length - 1] };
}
function teksPeriode(laporan) {
  if (laporan.periode && laporan.periode.trim()) return laporan.periode.trim();
  const p = hitungPeriode(laporan);
  if (!p) return "";
  const { awal: a, akhir: z } = p;
  if (a.t === z.t) return `${a.d} ${BULAN[a.m - 1]} ${a.y}`;
  if (a.y !== z.y) return `${a.d} ${BULAN[a.m - 1]} ${a.y} ${NDASH} ${z.d} ${BULAN[z.m - 1]} ${z.y}`;
  if (a.m !== z.m) return `${a.d} ${BULAN[a.m - 1]} ${NDASH} ${z.d} ${BULAN[z.m - 1]} ${z.y}`;
  return `${a.d} ${NDASH} ${z.d} ${BULAN[z.m - 1]} ${z.y}`;
}
function namaFile(laporan) {
  const pt = String(laporan.perusahaan || "Perusahaan").trim().replace(/[^\w]+/g, "_").replace(/^_|_$/g, "");
  const p = hitungPeriode(laporan);
  let per = "";
  if (p) {
    const { awal: a, akhir: z } = p;
    per = a.y === z.y
      ? `${a.d}${BULAN3[a.m - 1]}-${z.d}${BULAN3[z.m - 1]}_${z.y}`
      : `${a.d}${BULAN3[a.m - 1]}${a.y}-${z.d}${BULAN3[z.m - 1]}${z.y}`;
  }
  return `Laporan_Biaya_Operasional_${pt}${per ? "_" + per : ""}.xlsx`;
}

// ---------- angka ----------
function bulat(n) { return Math.round(Number(n) || 0); }
function hargaSatuan(it) {
  const q = Number(it.qty) || 0;
  return q > 0 ? (Number(it.jumlah) || 0) / q : 0;
}
function fmtRp(n) {
  return "Rp " + bulat(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// ---------- teks deskripsi ----------
function kegiatanJap(b) {
  const kapal = (b.kapal || "").trim();
  const keg = (b.kegiatan || "").trim();
  return keg ? `${keg} Ex ${kapal}` : `Kegiatan ${kapal}`;
}

/** Baris Excel untuk satu item: { desc, qtyText, harga (angka|null), jumlah, rumus (bool) } */
function barisItem(b, it) {
  const kat = b.kategori;
  const jumlah = bulat(it.jumlah);
  const ket = (it.keterangan || "").trim();
  if (kat === "forklift_aps" || kat === "forklift_jap") {
    const shift = Math.max(1, bulat(it.shift) || 1);
    const kap = (it.kapasitas || "").trim();
    const hari = rapikanHari(it.hari) || hariSebenarnya(it.tanggal);
    const tgl = tglPendek(it.tanggal);
    const kepala = [`Forklift${kap ? " " + kap : ""}`, [hari, tgl].filter(Boolean).join(" ") + (shift > 1 ? ` (${shift} shift)` : "")]
      .filter((s) => s.trim()).join(` ${DASH} `);
    if (it.jenis === "operator") {
      const k = ket || (kat === "forklift_jap" ? kegiatanJap(b) : "");
      return { desc: `${kepala} ${DASH} Operator${k ? `  (${k})` : ""}`, qtyText: `${shift} Shift`, harga: null, jumlah, rumus: false };
    }
    if (it.jenis === "bbm") {
      return { desc: `${kepala} ${DASH} BBM${ket ? `  (${ket})` : ""}`, qtyText: "", harga: null, jumlah, rumus: false };
    }
    if (it.jenis === "etoll") {
      return { desc: ket ? `E-Toll (${ket})` : "E-Toll", qtyText: "", harga: null, jumlah, rumus: false };
    }
    return { desc: ket || kepala, qtyText: "", harga: null, jumlah, rumus: false };
  }
  if (kat === "refund" || kat === "alat_mekanik" || (Number(it.qty) > 0 && (it.satuan || "").trim())) {
    const q = Number(it.qty) || 1;
    const sat = (it.satuan || (kat === "refund" ? "Shift" : kat === "alat_mekanik" ? "Rit" : "")).trim();
    const desc = kat === "refund" ? `Refund forklift ${DASH} ${ket}` : ket;
    return { desc, qtyText: `${q} ${sat}`.trim(), harga: jumlah / q, jumlah, rumus: true, qty: q };
  }
  return { desc: ket, qtyText: "", harga: null, jumlah, rumus: false };
}

// ---------- susun bagian sesuai urutan laporan ----------
function susun(laporan) {
  const kelompok = {}; // kategori -> [ {judulKey, bagian, items} ]
  for (const k of URUTAN) kelompok[k] = [];
  (laporan.bagian || []).forEach((b, idx) => {
    const kat = URUTAN.includes(b.kategori) ? b.kategori : "perbaikan_unit";
    const items = (b.items || []).filter((it) => it && (bulat(it.jumlah) || (it.keterangan || "").trim()));
    if (!items.length) return;
    // APS dan refund selalu satu bagian; yang lain per kapal/unit.
    let kunci;
    if (kat === "forklift_aps") kunci = "aps";
    else if (kat === "refund") kunci = "refund:" + (b.lokasi_pihak || "JAP").trim().toUpperCase();
    else if (kat === "forklift_jap") kunci = "jap:" + (b.kapal || "").trim().toUpperCase() + "|" + (b.kegiatan || "").trim().toUpperCase();
    else if (kat === "perbaikan_unit") kunci = "unit:" + (b.unit || "").trim().toUpperCase();
    else kunci = "mek:" + (b.lokasi_pihak || "").trim().toUpperCase() + "|" + (b.kapal || "").trim().toUpperCase();
    let g = kelompok[kat].find((x) => x.kunci === kunci);
    if (!g) { g = { kunci, bagian: { ...b, kategori: kat }, items: [], sumber: [] }; kelompok[kat].push(g); }
    g.items.push(...items);
    g.sumber.push(idx);
  });

  const hasil = [];
  let hurufIdx = 0;
  for (const kat of URUTAN) {
    const daftar = kelompok[kat];
    if (!daftar.length) continue;
    const huruf = String.fromCharCode(65 + hurufIdx++);
    daftar.forEach((g, i) => {
      const b = g.bagian;
      const kode = daftar.length > 1 ? `${huruf}${i + 1}` : huruf;
      // E-Toll selalu di akhir bagian forklift, seperti contoh.
      let items = g.items;
      if (kat === "forklift_aps" || kat === "forklift_jap") {
        items = items.filter((x) => x.jenis !== "etoll").concat(items.filter((x) => x.jenis === "etoll"));
      }
      const kapal = (b.kapal || "").trim();
      const pihak = (b.lokasi_pihak || "").trim();
      let judul, sub, grup = null;
      if (kat === "forklift_aps") {
        judul = `BIAYA OPS FORKLIFT ${DASH} KEGIATAN DI APS`;
        sub = "Subtotal Kegiatan di APS";
      } else if (kat === "forklift_jap") {
        const keg = (b.kegiatan || "").trim();
        judul = `KEGIATAN DI JAP ${DASH} ${(keg ? keg + " " : "")}Ex ${kapal}`.toUpperCase();
        sub = `Subtotal Kegiatan di JAP ${DASH} Ex ${kapal}`;
      } else if (kat === "refund") {
        judul = `REFUND ${(pihak || "JAP").toUpperCase()}`;
        sub = `Subtotal Refund ${pihak || "JAP"}`;
      } else if (kat === "perbaikan_unit") {
        const unit = (b.unit || "").trim();
        grup = "BIAYA PERBAIKAN UNIT";
        judul = `PERBAIKAN UNIT ${unit}`.trim().toUpperCase();
        sub = `Subtotal Perbaikan Unit${unit ? " " + unit : ""}`;
      } else {
        grup = "BIAYA OPS ALAT MEKANIK / TRUCKING";
        judul = `ALAT MEKANIK${pihak ? " " + pihak : ""} ${DASH} ${kapal}`.toUpperCase();
        sub = `Subtotal Alat Mekanik ${kapal}`;
      }
      const baris = items.map((it) => barisItem(b, it));
      hasil.push({
        kategori: kat, kode, grup: i === 0 ? grup : null, sumber: g.sumber,
        judul: `${kode}. ${judul}`, subtotalLabel: sub, baris,
        subtotal: baris.reduce((s, r) => s + r.jumlah, 0),
      });
    });
  }
  const hurufAkhir = String.fromCharCode(64 + hurufIdx);
  return {
    perusahaan: (laporan.perusahaan || "").trim(),
    periode: teksPeriode(laporan),
    bagian: hasil,
    total: hasil.reduce((s, x) => s + x.subtotal, 0),
    labelTotal: hurufIdx > 1 ? `TOTAL BIAYA OPERASIONAL (A s/d ${hurufAkhir})` : "TOTAL BIAYA OPERASIONAL",
  };
}

// ---------- peringatan untuk diperiksa manusia ----------
function cekPeringatan(laporan) {
  const out = []; // { bi, ii, pesan }
  (laporan.bagian || []).forEach((b, bi) => {
    (b.items || []).forEach((it, ii) => {
      const forklift = b.kategori === "forklift_aps" || b.kategori === "forklift_jap";
      const j = bulat(it.jumlah);
      if (!j) out.push({ bi, ii, pesan: "Jumlah masih kosong / nol." });
      else if (j < 1000) out.push({ bi, ii, pesan: `Jumlah ${fmtRp(j)} kecil sekali. Mungkin maksudnya ribuan (${fmtRp(j * 1000)})?` });
      if (forklift && it.jenis !== "etoll") {
        if (!parseTgl(it.tanggal)) out.push({ bi, ii, pesan: "Tanggal belum diisi / tidak valid." });
        else {
          const asli = hariSebenarnya(it.tanggal);
          const tulis = rapikanHari(it.hari);
          if (tulis && tulis !== asli) out.push({ bi, ii, pesan: `Tertulis "${tulis}", padahal ${tglPendek(it.tanggal)} jatuh pada hari ${asli}.`, perbaikiHari: asli });
        }
      }
      if ((b.kategori === "refund" || b.kategori === "alat_mekanik") && j) {
        const h = hargaSatuan(it);
        if (!(Number(it.qty) > 0)) out.push({ bi, ii, pesan: "Qty belum diisi." });
        else if (Math.abs(h - Math.round(h)) > 1e-9) out.push({ bi, ii, pesan: `Harga satuan tidak bulat (${fmtRp(h)}). Cek qty atau jumlahnya.` });
      }
    });
  });
  return out;
}

// ---------- buat workbook (ExcelJS) ----------
function buatWorkbook(ExcelJS, laporan) {
  const L = susun(laporan);
  const wb = new ExcelJS.Workbook();
  wb.creator = L.perusahaan || "Laporan";
  const ws = wb.addWorksheet("Biaya Operasional", {
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  [5, 81.28515625, 13.140625, 14.42578125, 18].forEach((w, i) => { ws.getColumn(i + 1).width = w; });

  const garis = { style: "thin", color: { argb: WARNA.garis } };
  const border = { top: garis, left: garis, bottom: garis, right: garis };
  const ALIGN = ["center", "left", "center", "right", "right"];
  let r = 0;

  function gayaBaris(row, { fill, size = 10, bold = false, putih = false, align, color }) {
    for (let c = 1; c <= 5; c++) {
      const cell = ws.getCell(row, c);
      cell.font = { name: "Arial", size, bold, color: { argb: putih ? "FFFFFFFF" : (color || "FF000000") } };
      if (fill) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fill } };
      cell.border = border;
      cell.alignment = { horizontal: align || ALIGN[c - 1], vertical: "middle" };
    }
  }
  function barisPenuh(teks, opt, tinggi) {
    r++;
    ws.getCell(r, 1).value = teks;
    gayaBaris(r, opt);
    ws.mergeCells(r, 1, r, 5);
    if (tinggi) ws.getRow(r).height = tinggi;
    return r;
  }

  // Judul
  barisPenuh(L.perusahaan, { fill: WARNA.judul, size: 22, bold: true, putih: true, align: "center" }, 33.75);
  barisPenuh("LAPORAN BIAYA OPERASIONAL", { fill: WARNA.judul, size: 12, bold: true, putih: true, align: "center" }, 19.5);
  barisPenuh(L.periode ? `Periode: ${L.periode}` : "Periode: -", { fill: WARNA.judul, size: 10, putih: true, align: "center" }, 15);
  r++; // baris kosong

  // Kepala kolom
  r++;
  ["No.", "Deskripsi", "Qty / Satuan", "Harga Satuan", "Jumlah"].forEach((t, i) => { ws.getCell(r, i + 1).value = t; });
  gayaBaris(r, { fill: WARNA.kolom, bold: true, putih: true, align: "center" });
  ws.getCell(r, 2).alignment = { horizontal: "left", vertical: "middle" };
  ws.getRow(r).height = 21.75;

  const selSubtotal = [];
  for (const bg of L.bagian) {
    const w = WARNA[bg.kategori];
    if (bg.grup) barisPenuh(bg.grup, { fill: w.header, size: 12, bold: true, putih: true, align: "left" }, 21.75);
    barisPenuh(bg.judul, { fill: w.header, size: 11, bold: true, putih: true, align: "left" }, 19.5);
    const awal = r + 1;
    bg.baris.forEach((br, i) => {
      r++;
      ws.getCell(r, 1).value = i + 1;
      ws.getCell(r, 2).value = br.desc;
      if (br.qtyText) ws.getCell(r, 3).value = br.qtyText;
      if (br.rumus) {
        ws.getCell(r, 4).value = br.harga;
        ws.getCell(r, 5).value = { formula: `${br.qty}*D${r}`, result: br.jumlah };
      } else {
        ws.getCell(r, 5).value = br.jumlah;
      }
      gayaBaris(r, { fill: w.isi });
      ws.getCell(r, 4).numFmt = RUPIAH;
      ws.getCell(r, 5).numFmt = RUPIAH;
      ws.getRow(r).height = 15;
    });
    const akhir = r;
    r++;
    ws.getCell(r, 1).value = bg.subtotalLabel;
    ws.getCell(r, 5).value = { formula: `SUM(E${awal}:E${akhir})`, result: bg.subtotal };
    gayaBaris(r, { fill: w.subtotal, bold: true, align: "right" });
    ws.getCell(r, 5).numFmt = RUPIAH;
    ws.mergeCells(r, 1, r, 4);
    ws.getRow(r).height = 15;
    selSubtotal.push(`E${r}`);
  }

  // Total
  r++;
  ws.getCell(r, 1).value = L.labelTotal;
  ws.getCell(r, 5).value = selSubtotal.length
    ? { formula: selSubtotal.join("+"), result: L.total }
    : 0;
  gayaBaris(r, { fill: WARNA.judul, size: 11, bold: true, putih: true, align: "right" });
  ws.getCell(r, 5).numFmt = RUPIAH;
  ws.mergeCells(r, 1, r, 4);
  ws.getRow(r).height = 20.25;

  // Catatan
  function barisCatatan(teks, font, tinggi, bingkai = border) {
    r++;
    ws.getCell(r, 1).value = teks;
    for (let c = 1; c <= 5; c++) {
      const cell = ws.getCell(r, c);
      cell.font = { name: "Arial", ...font };
      cell.border = bingkai;
      cell.alignment = { horizontal: "left", vertical: "middle" };
    }
    ws.mergeCells(r, 1, r, 5);
    if (tinggi) ws.getRow(r).height = tinggi;
  }
  const abu = { size: 9, color: { argb: "FF404040" } };
  r++;
  // File asli: baris CATATAN tanpa garis kanan.
  barisCatatan("CATATAN", { size: 10, bold: true, color: { argb: "FF000000" } }, null, { top: garis, left: garis, bottom: garis });
  const ada = [...new Set(L.bagian.map((b) => b.kategori))];
  if (ada.length) barisCatatan("• Warna seksi: " + ada.map((k) => LEGENDA[k]).join(", ") + ".", abu, 15);
  // Seperti file asli: 6 baris kosong berbingkai untuk catatan tulisan tangan.
  for (let i = 0; i < 6; i++) barisCatatan(null, abu, 15);
  return wb;
}

const api = {
  URUTAN, NAMA_KATEGORI, HARI,
  parseTgl, hariSebenarnya, tglPendek, rapikanHari,
  teksPeriode, namaFile, susun, barisItem, cekPeringatan, buatWorkbook, fmtRp, hargaSatuan,
};
export default api;
