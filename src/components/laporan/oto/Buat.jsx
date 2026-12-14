"use client";

/*
 * Buat / ubah laporan dari pesan WhatsApp — alur & tampilan dari app Laporan Oto.
 * Disimpan ke op_reports (pesan + data per bagian), seksi/item ikut ditulis untuk daftar & total.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Plus, RotateCcw, Share2, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import L from "@/lib/wa/laporan-excel.js";
import Aturan from "@/lib/wa/aturan.js";
import Contoh from "@/lib/wa/contoh.js";
import { keInput } from "@/lib/wa/ke-input";
import { xlsxOto } from "@/lib/excel/actions";
import { deliverBlob, shareBlob } from "@/lib/pdf/share";
import { createOpReport, updateOpReport } from "@/app/(app)/laporan/baru/actions";
import { bacaAI as bacaAIServer } from "@/app/(app)/laporan/ai-actions";
import Bagian, { bagianBaru, barisBaru } from "./Bagian.jsx";
import Ringkasan from "./Ringkasan.jsx";
import { beritahu, Isian, Kartu, KotakDialog, tanya, Tombol } from "./ui.jsx";

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** @param {{ reportId?: string, awal?: { teks: string, data: any, status: "Draft" | "Final" }, pt?: string, ai?: boolean }} props */
export default function Buat({ reportId, awal = { teks: "", data: null, status: "Draft" }, pt = "", ai = false }) {
  const [id, setId] = useState(reportId || null);
  const [teks, setTeks] = useState(awal.teks);
  const [data, setData] = useState(awal.data);
  const [status, setStatus] = useState(awal.status);
  const [tersimpan, setTersimpan] = useState(awal.data ? JSON.stringify({ teks: awal.teks, data: awal.data }) : "");
  const [pesan, setPesan] = useState(null); // { teks, error }
  const [sibuk, setSibuk] = useState(""); // "", "ai", "file", "simpan"
  const [fokus, setFokus] = useState(null);
  const langkah2 = useRef(null);
  const kunciDraf = `foms:wa:${id || "new"}`;
  const pulih = useRef(false);

  // Draf yang belum disimpan bertahan saat pindah halaman / tutup browser.
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(kunciDraf) || "null");
      if (s) { setTeks(s.teks || ""); setData(s.data || null); }
    } catch { /* abaikan */ }
    pulih.current = true;
  }, [kunciDraf]);

  const susunan = useMemo(() => data && L.susun(data), [data]);
  const peringatan = useMemo(() => (data ? L.cekPeringatan(data) : []), [data]);
  const perBaris = useMemo(() => {
    const m = {};
    for (const p of peringatan) (m[`${p.bi}:${p.ii}`] ||= []).push(p);
    return m;
  }, [peringatan]);
  const berubah = !!data && tersimpan !== JSON.stringify({ teks, data });

  useEffect(() => {
    if (!pulih.current) return;
    try {
      if (berubah || (!data && teks)) localStorage.setItem(kunciDraf, JSON.stringify({ teks, data }));
      else localStorage.removeItem(kunciDraf);
    } catch { /* abaikan */ }
  }, [teks, data, berubah, kunciDraf]);

  /** Ubah salinan data lalu simpan. Dipanggil dari aksi pengguna, jadi `data` selalu terbaru. */
  function ubah(fn) {
    const d = structuredClone(data);
    fn(d);
    setData(d);
  }

  /** Pasang hasil pembaca (aturan / AI), urut seperti di Excel. */
  function pasang(hasil) {
    const asal = hasil.bagian || [];
    const urut = [...asal].sort((a, b) => L.URUTAN.indexOf(a.kategori) - L.URUTAN.indexOf(b.kategori));
    const baru = {
      perusahaan: data?.perusahaan || pt, periode: "", bagian: urut, catatan_ai: hasil.catatan_ai || [],
      tidak_terbaca: (hasil.tidak_terbaca || []).map((t) => ({ teks: t.teks, bagian: urut.indexOf(asal[t.bagian]) })),
    };
    setData(baru);
    setTimeout(() => langkah2.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return baru;
  }

  function baca() {
    if (!teks.trim()) { setPesan({ teks: "Tempel dulu pesan laporannya di kotak atas.", error: true }); return; }
    const d = pasang(Aturan.bacaLaporan(teks));
    const n = d.bagian.reduce((s, b) => s + b.items.length, 0), t = d.tidak_terbaca.length;
    setPesan({ teks: t ? `${n} baris terbaca, ${t} baris belum terbaca.` : `Selesai, ${n} baris terbaca.` });
  }

  async function bacaAI() {
    if (data && !(await tanya("Hasil dari AI akan mengganti hasil yang sekarang. Lanjut?"))) return;
    setSibuk("ai");
    try {
      const r = await bacaAIServer(teks.trim());
      if (!r.ok) { await beritahu(r.error); return; }
      pasang(r.hasil);
      setPesan({ teks: "Selesai dibaca AI. Periksa lagi angkanya." });
    } catch { await beritahu("Tidak bisa terhubung ke server. Cek koneksi internet."); }
    finally { setSibuk(""); }
  }

  function tambahkan(i) {
    const d = structuredClone(data);
    const [t] = d.tidak_terbaca.splice(i, 1);
    if (!d.bagian.length) d.bagian.push(bagianBaru("perbaikan_unit"));
    const bi = d.bagian[t.bagian] ? t.bagian : d.bagian.length - 1;
    const b = d.bagian[bi];
    // "crane 2 jam = 800" → keterangan "crane 2 jam", jumlah 800.000. Tanpa "=" jumlah dibiarkan 0.
    const m = /^(.*?)\s*=\s*([\d.,]*\d)\b(.*)$/.exec(t.teks);
    b.items.push(barisBaru(b, { keterangan: m ? (m[1] + " " + m[3]).trim() : t.teks, jumlah: m ? Aturan.angka(m[2]) : 0 }));
    setData(d);
    setFokus({ k: `${bi}:${b.items.length - 1}`, t: Date.now() });
  }

  /** Simpan ke daftar laporan (buat baru atau perbarui). Mengembalikan pesan error, atau "" jika berhasil. */
  async function simpan(st = status) {
    try {
      const input = keInput(data, teks, st);
      const r = id ? await updateOpReport(id, input) : await createOpReport(input);
      if (!r.ok) return r.error;
      if (r.demo) return "Mode demo, tidak tersimpan.";
      if (!id) { try { localStorage.removeItem("foms:wa:new"); } catch { /* abaikan */ } setId(r.id); window.history.replaceState(null, "", `/laporan/${r.id}/edit`); }
      setStatus(st);
      setTersimpan(JSON.stringify({ teks, data }));
      return "";
    } catch { return "Tidak bisa terhubung ke server."; }
  }
  async function tombolSimpan(st) {
    setSibuk("simpan");
    const err = await simpan(st);
    setSibuk("");
    if (err) await beritahu(`Belum tersimpan: ${err}`);
  }

  async function siap() {
    const n = peringatan.length + data.tidak_terbaca.length;
    return !n || tanya(`Masih ada ${n} hal yang belum dicek. Tetap buat Excel?`, "Tetap buat");
  }
  // Excel selalu dibuat walau gagal menyimpan (mis. sinyal hilang); laporan bisa disimpan nanti.
  async function keluarkan(cara) {
    if (!(await siap())) return;
    setSibuk("file");
    try {
      const err = berubah ? await simpan() : "";
      const { blob, name } = await xlsxOto(data);
      await (cara === "bagikan" ? shareBlob : deliverBlob)(blob, name, XLSX);
      if (err) setPesan({ teks: `Excel dibuat, tapi belum tersimpan: ${err}`, error: true });
    } catch (e) { if (e?.name !== "AbortError") await beritahu("Gagal membuat Excel."); }
    finally { setSibuk(""); }
  }
  const download = () => keluarkan("unduh");
  const bagikan = () => keluarkan("bagikan");

  const ringkasan = data && (
    <Ringkasan
      data={data} susunan={susunan} ubah={ubah} sibuk={sibuk} onDownload={download} onBagikan={bagikan}
      onSimpan={() => tombolSimpan()} status={sibuk === "simpan" ? "Menyimpan…" : berubah ? "Belum disimpan di riwayat" : "Tersimpan di riwayat"}
    />
  );

  return (
    <div className="flex min-h-full flex-col pb-40 lg:pb-0">
      <KotakDialog />
      <PageHeader
        back={{ href: "/laporan", label: "Semua laporan" }}
        title={id ? "Ubah Laporan Biaya" : "Buat Laporan Biaya"}
        badge={id ? <RdStatusBadge status={status} /> : undefined}
        subtitle={susunan ? `${susunan.bagian.length} bagian · ${L.fmtRp(susunan.total)}` : "Dari pesan WhatsApp"}
        actions={data && status !== "Final" ? (
          <button onClick={() => tombolSimpan("Final")} disabled={!!sibuk} className="btn btn-primary">Finalkan</button>
        ) : null}
      />

      <div className="grid items-start gap-4 p-5 md:p-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          <Kartu
            nomor="1" judul="Tempel pesan WhatsApp"
            sub="Salin pesan laporan dari WhatsApp, tempel di sini, lalu tekan Baca laporan. Salah ketik tidak apa-apa."
            kaki={<>
              {pesan && (
                <p role="status" className={`mr-auto flex items-center gap-2 text-[15px] ${pesan.error ? "text-merah" : "text-redup"}`}>
                  {!pesan.error && <CheckCircle2 className="size-4 flex-none text-aksen-700" />}{pesan.teks}
                </p>
              )}
              <Tombol onClick={() => { setTeks(Contoh.TEKS); setPesan({ teks: "Ini contoh pesan. Tekan Baca laporan." }); }}>Lihat contoh</Tombol>
              {ai && (
                <Tombol onClick={bacaAI} disabled={!teks.trim() || sibuk === "ai"}>
                  <Sparkles className={`size-4 ${sibuk === "ai" ? "animate-pulse" : ""}`} />{sibuk === "ai" ? "AI sedang membaca…" : "Baca dengan AI"}
                </Tombol>
              )}
              <Tombol varian="utama" onClick={baca}>Baca laporan</Tombol>
            </>}
          >
            <textarea
              aria-label="Pesan WhatsApp" value={teks} onChange={(e) => setTeks(e.target.value)}
              placeholder={"Contoh:\nSelasa 24 11 2026\nSpk Forklift = 15 ton\nOperator = 400.000\nbbm = 250.000"}
              className="min-h-52 w-full resize-y rounded-xl border border-garis-kuat bg-white p-3.5 text-base leading-relaxed outline-none transition-shadow focus:border-aksen-600 focus:ring-4 focus:ring-navy-100"
            />
          </Kartu>

          {data && (
            <div ref={langkah2} className="flex scroll-mt-3 flex-col gap-4">
              <Kartu nomor="2" judul="Periksa hasilnya" sub="Cocokkan dengan pesan. Ketuk baris yang salah untuk mengubahnya." className="muncul">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-[15px]">
                    <span className="text-redup">Periode</span>
                    <b>{L.teksPeriode(data) || "-"}</b>
                    <span className="ml-auto text-sm font-semibold text-navy-800 underline underline-offset-4 group-open:hidden">Ubah</span>
                  </summary>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Isian label="Periode (kosongkan = otomatis)" value={data.periode} placeholder={L.teksPeriode({ ...data, periode: "" })} onChange={(v) => ubah((d) => { d.periode = v; })} />
                    <Isian label="Nama perusahaan" value={data.perusahaan} onChange={(v) => ubah((d) => { d.perusahaan = v; })} />
                  </div>
                </details>

                {data.tidak_terbaca.length > 0 && (
                  <div className="mt-4 rounded-xl border border-kuning-300 bg-kuning-50 p-4">
                    <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="size-5 text-amber-600" />{data.tidak_terbaca.length} baris belum terbaca</p>
                    <p className="mb-2 text-sm text-redup">Tekan Tambahkan untuk memasukkannya, lalu isi angkanya.</p>
                    {data.tidak_terbaca.map((t, i) => (
                      <div key={i} className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-kuning-300 py-2.5">
                        <code className="min-w-0 break-words text-[15px]">{t.teks}</code>
                        <span className="flex gap-2">
                          <Tombol ukuran="kecil" onClick={() => tambahkan(i)}>Tambahkan</Tombol>
                          <Tombol ukuran="kecil" varian="polos" onClick={() => ubah((d) => { d.tidak_terbaca.splice(i, 1); })}>Abaikan</Tombol>
                        </span>
                      </div>
                    ))}
                    {ai && (
                      <Tombol ukuran="kecil" className="mt-2" onClick={bacaAI} disabled={sibuk === "ai"}>
                        <Sparkles className={`size-4 ${sibuk === "ai" ? "animate-pulse" : ""}`} />{sibuk === "ai" ? "AI sedang membaca…" : "Coba baca dengan AI"}
                      </Tombol>
                    )}
                  </div>
                )}
                {peringatan.length > 0 ? (
                  <p className="mt-4 flex items-center gap-2 rounded-xl border border-kuning-300 bg-kuning-50 px-4 py-3 text-[15px]">
                    <AlertTriangle className="size-5 flex-none text-amber-600" />Ada <b>{peringatan.length}</b> hal yang perlu dicek (tanda kuning di bawah).
                  </p>
                ) : data.bagian.length > 0 && !data.tidak_terbaca.length && (
                  <p className="mt-4 flex items-center gap-2 rounded-xl border border-navy-100 bg-navy-50 px-4 py-3 text-[15px]">
                    <CheckCircle2 className="size-5 flex-none text-aksen-700" />Tidak ada yang perlu dicek. Tinggal download Excel.
                  </p>
                )}
                {data.catatan_ai?.length > 0 && (
                  <div className="mt-4 rounded-xl border border-kuning-300 bg-kuning-50 px-4 py-3 text-[15px]">
                    <b>Catatan dari AI:</b>
                    <ul className="mt-1 list-disc pl-5">{data.catatan_ai.map((c, i) => <li key={i}>{c}</li>)}</ul>
                  </div>
                )}
              </Kartu>

              {data.bagian.map((b, bi) => (
                <Bagian
                  key={bi} b={b} bi={bi} ubah={ubah} fokus={fokus} peringatan={perBaris}
                  info={susunan.bagian.find((x) => x.sumber.includes(bi))}
                  adaSebelum={bi > 0} adaSesudah={bi < data.bagian.length - 1}
                />
              ))}

              <div className="flex flex-wrap gap-3">
                <Tombol onClick={() => ubah((d) => { d.bagian.push(bagianBaru()); })}><Plus className="size-5" />Tambah bagian</Tombol>
                {!id && (
                  <Tombol varian="hapus" onClick={async () => { if (await tanya("Hapus semua hasil? (pesan WhatsApp tetap ada)", "Hapus", true)) { setData(null); setPesan(null); window.scrollTo({ top: 0, behavior: "smooth" }); } }}>
                    <RotateCcw className="size-5" />Mulai dari awal
                  </Tombol>
                )}
              </div>

              <div className="lg:hidden">{ringkasan}</div>
            </div>
          )}
        </div>

        <aside className="hidden lg:sticky lg:top-3 lg:block">{ringkasan || <Ringkasan data={null} />}</aside>
      </div>

      {/* Bilah bawah (HP), menutup tab bar FOMS seperti editor lama */}
      {data && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-center gap-x-3 gap-y-2.5 border-t border-garis bg-white px-4 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] lg:hidden">
          <div className="flex basis-full items-baseline justify-between">
            <span className="text-sm text-redup">Total biaya</span>
            <span className="text-xl font-extrabold tabular-nums">{L.fmtRp(susunan.total)}</span>
          </div>
          <Tombol onClick={bagikan} disabled={!!sibuk} className="flex-1"><Share2 className="size-5" />Bagikan</Tombol>
          <Tombol varian="utama" onClick={download} disabled={!!sibuk} className="flex-1"><Download className="size-5" />Download Excel</Tombol>
        </div>
      )}
    </div>
  );
}
