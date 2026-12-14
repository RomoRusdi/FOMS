"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, ChevronDown, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import L from "@/lib/wa/laporan-excel.js";
import { Isian, Pilihan, tanya, Tombol } from "./ui.jsx";

// Warna kategori sama dengan Excel: [warna judul, warna isi].
export const WARNA = {
  forklift_aps: ["#C55A11", "#FCE4D6"], forklift_jap: ["#2E5496", "#DEEAF6"], refund: ["#548235", "#E2EFDA"],
  perbaikan_unit: ["#7030A0", "#E4DFEC"], alat_mekanik: ["#31859B", "#DAEEF3"],
};
const JENIS_FORKLIFT = [["operator", "Operator"], ["bbm", "BBM"], ["etoll", "E-Toll"], ["lainnya", "Lainnya"]];
const KATEGORI = L.URUTAN.map((k) => [k, L.NAMA_KATEGORI[k]]);

export const forklift = (kat) => kat === "forklift_aps" || kat === "forklift_jap";
export const angkaTeks = (n) => (Number(n) ? Math.round(Number(n)).toLocaleString("id-ID") : "");
const parseRp = (s) => parseInt(String(s).replace(/\D/g, ""), 10) || 0;

export function bagianBaru(kategori = "forklift_jap") {
  return { kategori, lokasi_pihak: kategori === "forklift_jap" ? "JAP" : "", kapal: "", kegiatan: "", unit: "", items: [] };
}
export function barisBaru(b, isi = {}) {
  const kat = b.kategori;
  const akhir = forklift(kat) ? b.items.at(-1) || {} : {};
  return {
    jenis: forklift(kat) ? (isi.keterangan ? "lainnya" : "operator") : kat === "refund" ? "refund" : kat === "alat_mekanik" ? "alat" : "perbaikan",
    tanggal: akhir.tanggal || "", hari: akhir.hari || "", kapasitas: akhir.kapasitas || "", shift: forklift(kat) ? akhir.shift || 1 : 0,
    keterangan: "", qty: 0, satuan: kat === "refund" ? "Shift" : kat === "alat_mekanik" ? "Rit" : "", jumlah: 0, ...isi,
  };
}

export function KodeBagian({ kode, kategori, kecil }) {
  return (
    <span
      className={`grid flex-none place-items-center rounded-lg font-bold text-white ${kecil ? "h-6 min-w-6 px-1 text-xs" : "h-8 min-w-8 px-1.5 text-sm"}`}
      style={{ background: WARNA[kategori]?.[0] }}
    >{kode || "–"}</span>
  );
}

/** Satu bagian laporan (mis. "A. Biaya ops forklift — kegiatan di APS") beserta baris-barisnya. */
export default function Bagian({ b, bi, info, peringatan, ubah, fokus, adaSebelum, adaSesudah }) {
  const [buka, setBuka] = useState(() => new Set());
  const [aturBagian, setAturBagian] = useState(!b.items.length);
  const ref = useRef(null);
  const kat = b.kategori;
  const [warna, lembut] = WARNA[kat] || WARNA.forklift_jap;

  useEffect(() => {
    if (!fokus?.k.startsWith(`${bi}:`)) return;
    setBuka((s) => new Set(s).add(fokus.k));
    setTimeout(() => ref.current?.querySelector(`[data-k="${fokus.k}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  }, [fokus, bi]);

  const alih = (k) => setBuka((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const setB = (f) => (v) => ubah((d) => { d.bagian[bi][f] = v; });
  const setI = (ii, f) => (v) => ubah((d) => { d.bagian[bi].items[ii][f] = v; });
  const subtotal = b.items.reduce((s, it) => s + (Math.round(Number(it.jumlah)) || 0), 0);
  const judul = info ? info.judul.slice(info.kode.length + 2) : `${L.NAMA_KATEGORI[kat]} (masih kosong)`;

  function isian(it, ii) {
    const uang = (label) => <Isian label={label} value={it.jumlah} format={angkaTeks} parse={parseRp} onChange={setI(ii, "jumlah")} inputMode="numeric" className="[&_input]:text-right [&_input]:tabular-nums" />;
    if (forklift(kat)) return <>
      <Pilihan label="Jenis" value={it.jenis} opsi={JENIS_FORKLIFT} onChange={setI(ii, "jenis")} />
      <Isian label="Tanggal" type="date" value={it.tanggal} onChange={setI(ii, "tanggal")} />
      <Isian label="Hari" value={it.hari} onChange={setI(ii, "hari")} />
      <Isian label="Forklift" value={it.kapasitas} placeholder="15 ton" onChange={setI(ii, "kapasitas")} />
      <Isian label="Shift" type="number" min="1" inputMode="numeric" value={it.shift || ""} parse={(t) => parseInt(t, 10) || 0} onChange={setI(ii, "shift")} />
      {uang("Jumlah (Rp)")}
      <Isian label="Keterangan" value={it.keterangan} onChange={setI(ii, "keterangan")} className="col-span-full" />
    </>;
    if (kat === "refund" || kat === "alat_mekanik") return <>
      <Isian label={kat === "refund" ? "Keterangan" : "Alat"} value={it.keterangan} onChange={setI(ii, "keterangan")} className="col-span-full" />
      <Isian label="Qty" type="number" min="0" step="any" inputMode="decimal" value={it.qty || ""} parse={(t) => parseFloat(String(t).replace(",", ".")) || 0} onChange={setI(ii, "qty")} />
      <Isian label="Satuan" value={it.satuan} placeholder={kat === "refund" ? "Shift" : "Rit"} onChange={setI(ii, "satuan")} />
      {uang("Total (Rp)")}
    </>;
    return <>
      <Isian label="Keterangan" value={it.keterangan} onChange={setI(ii, "keterangan")} className="col-span-full" />
      {uang("Jumlah (Rp)")}
    </>;
  }

  return (
    <section ref={ref} className="muncul overflow-hidden rounded-2xl border border-garis bg-white">
      <header className="flex items-center gap-3 px-5 py-3.5" style={{ background: lembut }}>
        <KodeBagian kode={info?.kode} kategori={kat} />
        <h3 className="min-w-0 flex-1 text-[13px] font-bold uppercase leading-snug tracking-wide" style={{ color: warna }}>{judul}</h3>
        <span className="font-bold tabular-nums whitespace-nowrap">{L.fmtRp(subtotal)}</span>
      </header>

      {b.items.map((it, ii) => {
        const k = `${bi}:${ii}`, terbuka = buka.has(k);
        const br = L.barisItem(b, it);
        const meta = [br.qtyText, br.harga != null ? `@ ${L.fmtRp(br.harga)}` : ""].filter(Boolean).join(" · ");
        return (
          <div key={ii} data-k={k} className="border-t border-garis">
            <button type="button" onClick={() => alih(k)} aria-expanded={terbuka}
              className="flex w-full cursor-pointer items-start gap-3 px-5 py-3.5 text-left hover:bg-kanvas/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-aksen-700">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug">{br.desc || "(belum ada keterangan)"}</span>
                {meta && <span className="mt-0.5 block text-sm text-redup">{meta}</span>}
              </span>
              <span className="font-semibold tabular-nums whitespace-nowrap">{L.fmtRp(br.jumlah)}</span>
              <ChevronDown aria-label={terbuka ? "Tutup" : "Ubah"} className={`mt-0.5 size-5 flex-none text-redup transition-transform ${terbuka ? "rotate-180" : ""}`} />
            </button>
            {(peringatan[k] || []).map((p, j) => (
              <div key={j} className="mx-5 mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-kuning-300 bg-kuning-50 px-3.5 py-2.5 text-[15px]">
                <AlertTriangle className="size-4 flex-none text-amber-600" />
                <span className="min-w-[12rem] flex-1">{p.pesan}</span>
                {p.perbaikiHari && <Tombol ukuran="kecil" onClick={() => setI(ii, "hari")(p.perbaikiHari)}>Ganti jadi {p.perbaikiHari}</Tombol>}
              </div>
            ))}
            {terbuka && (
              <div className="grid grid-cols-2 gap-3 px-5 pb-5 pt-1 sm:grid-cols-3">
                {isian(it, ii)}
                <div className="col-span-full flex justify-end">
                  <Tombol varian="hapus" ukuran="kecil" onClick={() => ubah((d) => { d.bagian[bi].items.splice(ii, 1); })}>
                    <Trash2 className="size-4" />Hapus baris
                  </Tombol>
                </div>
              </div>
            )}
          </div>
        );
      })}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-garis px-3 py-2.5">
        <Tombol varian="polos" ukuran="kecil" onClick={() => {
          ubah((d) => { d.bagian[bi].items.push(barisBaru(d.bagian[bi])); });
          setBuka((s) => new Set(s).add(`${bi}:${b.items.length}`));
        }}><Plus className="size-4" />Tambah baris</Tombol>
        <Tombol varian="polos" ukuran="kecil" aria-expanded={aturBagian} onClick={() => setAturBagian(!aturBagian)}>
          <SlidersHorizontal className="size-4" />Ubah bagian
        </Tombol>
        {aturBagian && (
          <div className="grid w-full grid-cols-1 gap-3 px-2 pb-2 pt-1 sm:grid-cols-2">
            <Pilihan label="Jenis bagian" value={kat} opsi={KATEGORI} onChange={setB("kategori")} />
            {kat === "forklift_jap" && <>
              <Isian label="Kapal" value={b.kapal} placeholder="MV …" onChange={setB("kapal")} />
              <Isian label="Kegiatan (boleh kosong)" value={b.kegiatan} placeholder="Delivery" onChange={setB("kegiatan")} />
            </>}
            {kat === "alat_mekanik" && <>
              <Isian label="Pihak (boleh kosong)" value={b.lokasi_pihak} placeholder="PT APS" onChange={setB("lokasi_pihak")} />
              <Isian label="Kapal" value={b.kapal} placeholder="MV …" onChange={setB("kapal")} />
            </>}
            {kat === "refund" && <Isian label="Refund dari" value={b.lokasi_pihak} placeholder="JAP" onChange={setB("lokasi_pihak")} />}
            {kat === "perbaikan_unit" && <Isian label="Unit" value={b.unit} placeholder="Tronton" onChange={setB("unit")} />}
            <div className="col-span-full flex flex-wrap gap-2">
              <Tombol ukuran="kecil" disabled={!adaSebelum} onClick={() => ubah((d) => { const l = d.bagian; [l[bi - 1], l[bi]] = [l[bi], l[bi - 1]]; })}><ArrowUp className="size-4" />Naikkan</Tombol>
              <Tombol ukuran="kecil" disabled={!adaSesudah} onClick={() => ubah((d) => { const l = d.bagian; [l[bi + 1], l[bi]] = [l[bi], l[bi + 1]]; })}><ArrowDown className="size-4" />Turunkan</Tombol>
              <Tombol varian="hapus" ukuran="kecil" className="ml-auto" onClick={async () => { if (await tanya("Hapus seluruh bagian ini?", "Hapus", true)) ubah((d) => { d.bagian.splice(bi, 1); }); }}>
                <Trash2 className="size-4" />Hapus bagian
              </Tombol>
            </div>
          </div>
        )}
      </footer>
    </section>
  );
}
