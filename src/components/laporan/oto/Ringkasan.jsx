"use client";

import { CheckCircle2, CircleDot, Download, Save, Share2 } from "lucide-react";
import L from "@/lib/wa/laporan-excel.js";
import { KodeBagian } from "./Bagian.jsx";
import { Isian, Tombol } from "./ui.jsx";

/** Ringkasan bergaya laporan cetak: kode bagian, garis titik, subtotal, lalu total bergaris dobel. */
export default function Ringkasan({ data, susunan, ubah, onDownload, onBagikan, onSimpan, status, sibuk }) {
  if (!data) {
    return (
      <section className="rounded-2xl border border-dashed border-garis-kuat p-6 text-center text-[15px] text-redup">
        Ringkasan biaya dan tombol Download Excel muncul di sini setelah pesan dibaca.
      </section>
    );
  }
  const saran = L.namaFile(data);
  return (
    <section className="muncul overflow-hidden rounded-2xl border border-garis bg-white">
      <header className="flex items-center gap-3 border-b border-garis px-5 py-4">
        <span className="grid size-8 flex-none place-items-center rounded-full bg-navy-50 text-sm font-bold text-navy-800 ring-1 ring-navy-100">3</span>
        <h2 className="text-[17px] font-bold text-navy-800">Simpan &amp; kirim</h2>
      </header>

      <div className="px-5 pt-4">
        <p className="text-xs font-bold uppercase tracking-[.14em] text-redup">{data.perusahaan || "Laporan"}</p>
        <p className="text-sm text-redup">{L.teksPeriode(data) || "Periode belum ada"}</p>
        <ul className="mt-3 space-y-2">
          {susunan.bagian.map((bg) => (
            <li key={bg.kode} className="flex items-end gap-2 text-[14px] leading-snug">
              <KodeBagian kode={bg.kode} kategori={bg.kategori} kecil />
              <span className="min-w-0">{bg.subtotalLabel.replace(/^Subtotal /, "")}</span>
              <span aria-hidden className="mb-1 min-w-4 flex-1 border-b-2 border-dotted border-garis-kuat" />
              <span className="tabular-nums whitespace-nowrap">{L.fmtRp(bg.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline justify-between gap-3 border-t-4 border-double border-tinta/70 pt-3">
          <span className="text-sm font-bold">Total</span>
          <span className="text-2xl font-extrabold tabular-nums tracking-tight">{L.fmtRp(susunan.total)}</span>
        </div>
      </div>

      <div className="space-y-3 p-5">
        <Isian
          label="Nama file Excel (boleh diganti)"
          value={data.namaFile}
          format={(v) => v || saran}
          parse={(t) => (t.trim() === saran ? "" : t)}
          onChange={(v) => ubah((d) => { d.namaFile = v; })}
          autoComplete="off"
          className="[&_input]:text-[15px]"
        />
        <Tombol varian="utama" className="w-full" onClick={onDownload} disabled={!!sibuk}><Download className="size-5" />Download Excel</Tombol>
        {onBagikan && <Tombol className="w-full" onClick={onBagikan} disabled={!!sibuk}><Share2 className="size-5" />Bagikan ke WhatsApp</Tombol>}
        <div className="flex items-center justify-between gap-2 border-t border-garis pt-3">
          <span className={`flex items-center gap-1.5 text-sm ${status === "Tersimpan di riwayat" ? "text-navy-800" : "text-redup"}`}>
            {status === "Tersimpan di riwayat" ? <CheckCircle2 className="size-4" /> : <CircleDot className="size-4" />}{status}
          </span>
          {status !== "Tersimpan di riwayat" && <Tombol ukuran="kecil" varian="polos" onClick={onSimpan} disabled={!!sibuk}><Save className="size-4" />Simpan</Tombol>}
        </div>
        <p className="text-xs text-redup">Laporan otomatis tersimpan di riwayat saat Download atau Bagikan.</p>
      </div>
    </section>
  );
}
