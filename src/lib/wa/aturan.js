/*
 * Pembaca berbasis aturan (tanpa AI): teks WhatsApp → data laporan.
 * bacaLaporan(teks) → { bagian: [...], catatan_ai: [], tidak_terbaca: [{ teks, bagian }] }
 * `tidak_terbaca[].bagian` = indeks bagian yang sedang aktif saat baris itu ditemukan (-1 jika belum ada).
 */

const KAMUS = {
  pasific: "Pacific", firs: "First", apolo: "Apollo", doly: "Dolly", reiciving: "Receiving",
  operatoer: "Operator", operatorr: "Operator", forklfit: "Forklift",
};
const RE = {
  hari: /^(senin|selasa|rabu|kamis|jum'?at|sabtu|minggu)\s+(\d{1,2})[\s\/.-]+(\d{1,2})[\s\/.-]+(\d{4})\b/i,
  spk: /spk\s+fork\w*\s*=\s*(\d+)\s*(?:ton|t)\b(?:.*?\(\s*(\d+)\s*shift)?/i,
  biaya: /^(operat\w*|bbm|e-?to+l+\w*)\W*=\s*([\d.,]+)/i,
  refund: /(\d+)\s*shift\s*x\s*([\d.,]+)\s*=\s*([\d.,]+)\s*(?:\(([^)]*)\))?/i,
  alat: /^([a-z][a-z ]*?)\s+(\d+)\s*rit\s*=\s*([\d.,]+)/i,
  ket: /^ket\W*?[:=]\s*(.*)$/i,
  perbaikan: /\b(filter|oli|ban|service|servis|sparepart|spare\s*part)\b/i,
};
const UNIT = /\b(tronton|truk|truck|dump\s*truck|trailer|forklift|crane)\b/i;

// "400.000" / "400,000" / "400" → 400000. Pengirim sering menulis dalam ribuan.
function angka(s) {
  const n = parseInt(String(s).replace(/[.,]/g, ""), 10) || 0;
  return n < 10000 ? n * 1000 : n;
}
function kamus(w) { return KAMUS[w.toLowerCase()] || w; }
// Title Case, kecuali kata campuran huruf besar-kecil (mis. "V.Nx") dibiarkan.
function judul(s) {
  return s.split(/\s+/).filter(Boolean).map((w) => {
    const k = kamus(w);
    if (k !== w) return k;
    if (w !== w.toLowerCase() && w !== w.toUpperCase()) return w;
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  }).join(" ");
}
function kalimat(s) {
  const t = s.split(/\s+/).filter(Boolean).map((w) => kamus(w).toLowerCase()).join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const AWAL_MV = /^[\s.]*m\s*v(?![a-z])[\s.]*/i;
function rapikanKapal(s) {
  const isi = String(s).replace(AWAL_MV, "").replace(/\bv\.?\s*(\d+)/gi, "V.$1").trim();
  return isi ? "MV " + judul(isi) : "";
}
function rapikanKet(s) {
  const t = String(s).replace(/^[-*•\s]+/, "").trim();
  if (AWAL_MV.test(t)) return "Kegiatan " + rapikanKapal(t);
  const m = /^kegiatan\s+(m\s*v\b.*)$/i.exec(t);
  if (m) return "Kegiatan " + rapikanKapal(m[1]);
  return judul(t);
}

function bacaLaporan(teks) {
  const bagian = [], tidak = [], refundTunda = [];
  let cur = null, hari = null, itemHari = [], ketHari = "", tungguKet = false;

  const baru = (kategori, ext = {}) => {
    cur = { kategori, lokasi_pihak: "", kapal: "", kegiatan: "", unit: "", items: [], ...ext };
    bagian.push(cur);
    hari = null; itemHari = []; ketHari = "";
    return cur;
  };
  const item = (x) => ({ tanggal: "", hari: "", kapasitas: "", shift: 0, keterangan: "", qty: 0, satuan: "", ...x });
  const forklift = () => cur && (cur.kategori === "forklift_aps" || cur.kategori === "forklift_jap");
  const pakaiKet = (k) => {
    ketHari = rapikanKet(k);
    for (const it of itemHari) if (it.jenis === "operator") it.keterangan = ketHari;
  };

  for (const asli of String(teks).split(/\r?\n/)) {
    const baris = asli.trim();
    if (!baris) continue;
    if (tungguKet) {
      tungguKet = false;
      if (/^[-*•]/.test(baris)) { pakaiKet(baris); continue; }
    }
    const s = baris.replace(/^[*\-•]+\s*/, "").replace(/\*+$/, "").replace(/\s+/g, " ").trim();
    let m;

    if (/^kegiatan\s+di\s+aps\b/i.test(s)) {
      cur = bagian.find((b) => b.kategori === "forklift_aps") || baru("forklift_aps", { lokasi_pihak: "APS" });
      hari = null; itemHari = []; ketHari = "";
    } else if (/^kegiatan\s+(?:pt\.?\s+)?jap\b/i.test(s)) {
      const keg = /["“”]\s*([^"“”]+?)\s*["“”]/.exec(s);
      const ex = /\bex\b\s*(.*)$/i.exec(s);
      baru("forklift_jap", { lokasi_pihak: "JAP", kegiatan: keg ? judul(keg[1]) : "", kapal: ex ? rapikanKapal(ex[1]) : "" });
    } else if ((m = /^ex\b\s*(.+)$/i.exec(s)) && cur && cur.kategori === "forklift_jap" && !cur.kapal) {
      cur.kapal = rapikanKapal(m[1]);
    } else if ((m = /^biaya\s+alat\s+mekanik\b\s*(.*)$/i.exec(s))) {
      const pt = /^(pt\.?\s+\w+)\s*(.*)$/i.exec(m[1]);
      baru("alat_mekanik", pt
        ? { lokasi_pihak: pt[1].replace(/\./g, "").toUpperCase(), kapal: rapikanKapal(pt[2]) }
        : { kapal: rapikanKapal(m[1]) });
    } else if ((m = /^refund\s*([a-z]*)\s*$/i.exec(s))) {
      baru("refund", { lokasi_pihak: (m[1] || "JAP").toUpperCase() });
    } else if ((m = RE.hari.exec(s))) {
      hari = {
        tanggal: `${m[4]}-${m[3].padStart(2, "0")}-${m[2].padStart(2, "0")}`,
        hari: judul(m[1].replace("'", "")), kapasitas: "", shift: 1,
      };
      itemHari = []; ketHari = "";
      if (!forklift()) tidak.push({ teks: baris, bagian: bagian.indexOf(cur) });
    } else if ((m = RE.spk.exec(s)) && hari) {
      hari.kapasitas = `${m[1]} ton`;
      hari.shift = m[2] ? +m[2] : 1;
      itemHari = []; ketHari = "";
    } else if ((m = RE.biaya.exec(s)) && forklift() && hari) {
      const w = m[1].toLowerCase();
      const jenis = w.startsWith("operat") ? "operator" : w === "bbm" ? "bbm" : "etoll";
      const it = item(jenis === "etoll"
        ? { jenis, tanggal: hari.tanggal, hari: hari.hari, jumlah: angka(m[2]) }
        : { jenis, tanggal: hari.tanggal, hari: hari.hari, kapasitas: hari.kapasitas, shift: hari.shift, jumlah: angka(m[2]) });
      if (jenis === "operator" && ketHari) it.keterangan = ketHari;
      cur.items.push(it);
      itemHari.push(it);
    } else if ((m = RE.ket.exec(s)) && forklift()) {
      if (m[1].trim()) pakaiKet(m[1]); else tungguKet = true;
    } else if ((m = RE.refund.exec(s))) {
      if (!cur || cur.kategori !== "refund") baru("refund", { lokasi_pihak: "JAP" });
      const it = item({ jenis: "refund", qty: +m[1], satuan: "Shift", jumlah: angka(m[3]) });
      cur.items.push(it);
      refundTunda.push([it, m[4] || ""]);
    } else if ((m = RE.alat.exec(s))) {
      if (!cur || cur.kategori !== "alat_mekanik") baru("alat_mekanik");
      cur.items.push(item({ jenis: "alat", keterangan: kalimat(m[1]), qty: +m[2], satuan: "Rit", jumlah: angka(m[3]) }));
    } else if (RE.perbaikan.test(s) && (m = /^(.*?)\s*=\s*([\d.,]+)\s*$/.exec(s))) {
      const u = UNIT.exec(m[1]);
      const unit = u ? judul(u[1]) : "";
      const b = bagian.find((x) => x.kategori === "perbaikan_unit" && x.unit === unit);
      if (b) cur = b; else baru("perbaikan_unit", { unit });
      cur.items.push(item({ jenis: "perbaikan", keterangan: kalimat(m[1]), jumlah: angka(m[2]) }));
    } else {
      tidak.push({ teks: baris, bagian: bagian.indexOf(cur) });
    }
  }

  // Keterangan refund dicocokkan ke kapal di seluruh pesan, jadi baru diisi di akhir.
  const kapal = [...new Set(bagian.map((b) => b.kapal).filter(Boolean))];
  for (const [it, isi] of refundTunda) it.keterangan = ketRefund(isi, kapal);

  return { bagian, catatan_ai: [], tidak_terbaca: tidak };
}

// "kpl apolo" → "kapal MV Apollo First". Jika cocok ke lebih dari satu kapal: "MV Genesis".
function ketRefund(isi, kapal) {
  return isi.trim().split(/\s+/).filter(Boolean).map((w) => {
    if (/^kpl$/i.test(w)) return "kapal";
    const k = kamus(w).toLowerCase();
    if (k.length < 4) return w;
    const cocok = kapal.filter((n) => n.toLowerCase().split(/\s+/).includes(k));
    if (cocok.length === 1) return cocok[0];
    if (cocok.length > 1) return "MV " + judul(k);
    return w.toLowerCase();
  }).join(" ");
}

const api = { bacaLaporan, angka, rapikanKapal, rapikanKet };
export default api;
