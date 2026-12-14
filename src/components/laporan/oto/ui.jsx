"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

/** Tanda memuat: ikon berputar + teks. Dipakai saat data sedang diambil. */
export function Memuat({ teks = "Memuat…", className = "" }) {
  return (
    <p role="status" className={`flex items-center justify-center gap-2 text-redup ${className}`}>
      <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />{teks}
    </p>
  );
}

const VARIAN = {
  utama: "bg-aksen-600 border-aksen-600 text-white font-bold hover:bg-aksen-700",
  biasa: "bg-white border-garis-kuat text-tinta font-semibold hover:bg-kanvas",
  hapus: "bg-white border-garis-kuat text-merah font-semibold hover:bg-red-50",
  polos: "border-transparent text-navy-800 font-semibold hover:bg-navy-50",
};
const UKURAN = { besar: "h-12 px-5 text-base", kecil: "h-11 px-3.5 text-[15px]" }; // kecil = 44px, batas sentuh minimum

export function Tombol({ varian = "biasa", ukuran = "besar", className = "", ...p }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl border whitespace-nowrap transition-[color,background-color,border-color,transform] active:scale-[.97] cursor-pointer
        disabled:opacity-50 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksen-700
        ${VARIAN[varian]} ${UKURAN[ukuran]} ${className}`}
      {...p}
    />
  );
}

const KOTAK = "h-12 w-full min-w-0 rounded-xl border border-garis-kuat bg-white px-3.5 text-base font-normal text-tinta outline-none transition-shadow focus:border-aksen-600 focus:ring-4 focus:ring-navy-100";

/** Input yang menyimpan teksnya sendiri selama diketik, supaya format (titik ribuan, nama saran) tidak mengganggu kursor. */
export function Isian({ label, value, onChange, format = (v) => v ?? "", parse = (t) => t, className = "", ...p }) {
  const [lokal, setLokal] = useState(null);
  // Nilai diganti dari luar (mis. form dikosongkan setelah disimpan): tampilkan nilai baru.
  useEffect(() => { if (lokal !== null && parse(lokal) !== value) setLokal(null); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 text-sm font-semibold ${className}`}>
      {label}
      <input
        className={KOTAK}
        value={lokal ?? format(value)}
        onFocus={() => setLokal(format(value))}
        onBlur={() => setLokal(null)}
        onChange={(e) => { setLokal(e.target.value); onChange(parse(e.target.value)); }}
        {...p}
      />
    </label>
  );
}

export function Pilihan({ label, value, onChange, opsi, className = "" }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 text-sm font-semibold ${className}`}>
      {label}
      <select className={KOTAK} value={value} onChange={(e) => onChange(e.target.value)}>
        {opsi.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

// Pengganti confirm() dan alert() bawaan browser. KotakDialog wajib dipasang sekali di App.
let tampilDialog = null;
/** Tanya ya/tidak. Mengembalikan Promise<boolean>. */
export const tanya = (teks, ya = "Lanjut", bahaya = false) => new Promise((ok) => tampilDialog?.({ teks, ya, bahaya, ok }));
/** Beri tahu satu kali. Mengembalikan Promise yang selesai saat ditutup. */
export const beritahu = (teks) => new Promise((ok) => tampilDialog?.({ teks, ok: () => ok(true) }));

export function KotakDialog() {
  const [d, setD] = useState(null);
  const ref = useRef(null);
  useEffect(() => { tampilDialog = setD; return () => { tampilDialog = null; }; }, []);
  useEffect(() => { if (d && !ref.current.open) ref.current.showModal(); }, [d]);
  if (!d) return null;
  const tutup = (hasil) => { ref.current.close(); d.ok(hasil); setD(null); };
  const tanyaYa = "ya" in d;
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); tutup(false); }}
      className="m-auto w-[min(420px,92vw)] rounded-2xl border border-garis bg-white p-0 text-tinta">
      <div className="flex flex-col gap-5 p-5">
        <p className="text-base leading-relaxed">{d.teks}</p>
        <div className="flex justify-end gap-3">
          {tanyaYa && <Tombol onClick={() => tutup(false)}>Batal</Tombol>}
          <Tombol varian={d.bahaya ? "hapus" : "utama"} autoFocus={!d.bahaya} onClick={() => tutup(true)}>{tanyaYa ? d.ya : "Oke"}</Tombol>
        </div>
      </div>
    </dialog>
  );
}

/** Kartu bergaya referensi: kepala berjudul hijau, isi, kaki tombol rata kanan. */
export function Kartu({ nomor, judul, sub, kaki, children, className = "" }) {
  return (
    <section className={`overflow-hidden rounded-2xl border border-garis bg-white ${className}`}>
      <header className="flex items-start gap-3 border-b border-garis px-5 py-4">
        {nomor && (
          <span className="grid size-8 flex-none place-items-center rounded-full bg-navy-50 text-sm font-bold text-navy-800 ring-1 ring-navy-100">{nomor}</span>
        )}
        <div className="min-w-0">
          <h2 className="text-[17px] font-bold leading-8 text-navy-800">{judul}</h2>
          {sub && <p className="text-[15px] text-redup">{sub}</p>}
        </div>
      </header>
      <div className="p-5">{children}</div>
      {kaki && <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-garis px-5 py-4">{kaki}</footer>}
    </section>
  );
}
