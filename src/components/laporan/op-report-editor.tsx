"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Masthead } from "@/components/layout/masthead";
import { formatNumber, formatRupiah } from "@/lib/format";
import type { OpReportStatus } from "@/lib/types";
import { opReportSchema } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { createOpReport, updateOpReport } from "@/app/(app)/laporan/baru/actions";
import {
  emptyItem,
  emptySection,
  type EditorInitial,
  type ItemDraft,
  type SectionDraft,
} from "./op-editor-types";

const digits = (s: string) => s.replace(/\D/g, "");
const amtNum = (s: string) => parseInt(digits(s), 10) || 0;
const amtShow = (s: string) => (digits(s) ? formatNumber(amtNum(s)) : "");

const uInput =
  "w-full border-b border-faint bg-transparent pb-1.5 text-[14px] text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta";

export function OpReportEditor({
  mode,
  reportId,
  initial,
}: {
  mode: "create" | "edit";
  reportId?: string;
  initial: EditorInitial;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [companyName, setCompanyName] = useState(initial.companyName);
  const [period, setPeriod] = useState(initial.period);
  const [notes, setNotes] = useState(initial.notes);
  const [sections, setSections] = useState<SectionDraft[]>(initial.sections);

  const storageKey = `foms:op:${mode === "edit" && reportId ? reportId : "new"}`;
  const hydrated = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const s = JSON.parse(saved) as EditorInitial;
        setCompanyName(s.companyName);
        setPeriod(s.period);
        setNotes(s.notes);
        setSections(s.sections?.length ? s.sections : [emptySection()]);
        toast.info("Draft dipulihkan", {
          description: "Melanjutkan isian yang belum tersimpan.",
        });
      }
    } catch {
      /* ignore */
    }
    hydrated.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ companyName, period, notes, sections }),
      );
    } catch {
      /* ignore */
    }
  }, [companyName, period, notes, sections, storageKey]);

  // — section/item mutators —
  const patchSection = (si: number, patch: Partial<SectionDraft>) =>
    setSections((prev) => prev.map((s, i) => (i === si ? { ...s, ...patch } : s)));
  const patchItem = (si: number, ii: number, patch: Partial<ItemDraft>) =>
    setSections((prev) =>
      prev.map((s, i) =>
        i === si
          ? { ...s, items: s.items.map((it, j) => (j === ii ? { ...it, ...patch } : it)) }
          : s,
      ),
    );
  const addSection = () => setSections((p) => [...p, emptySection()]);
  const removeSection = (si: number) =>
    setSections((p) => p.filter((_, i) => i !== si));
  const addItem = (si: number) =>
    setSections((p) =>
      p.map((s, i) => (i === si ? { ...s, items: [...s.items, emptyItem()] } : s)),
    );
  const removeItem = (si: number, ii: number) =>
    setSections((p) =>
      p.map((s, i) =>
        i === si ? { ...s, items: s.items.filter((_, j) => j !== ii) } : s,
      ),
    );

  const subtotalOf = (s: SectionDraft) =>
    s.items.reduce((n, it) => n + amtNum(it.amount), 0);
  const grandTotal = sections.reduce((n, s) => n + subtotalOf(s), 0);

  function submit(status: OpReportStatus) {
    const payload = {
      company_name: companyName.trim(),
      period_label: period.trim(),
      title: "Laporan Biaya Operasional",
      notes: notes.trim(),
      status,
      sections: sections
        .map((s, si) => ({
          title: s.title.trim(),
          subtotal_label: s.subtotal_label.trim(),
          sort_order: si,
          items: s.items
            .filter((it) => it.description.trim() || amtNum(it.amount) > 0)
            .map((it, ii) => ({
              description: it.description.trim(),
              qty: it.qty.trim() ? parseFloat(it.qty.replace(",", ".")) : null,
              unit: it.unit.trim(),
              unit_price: digits(it.unit_price) ? amtNum(it.unit_price) : null,
              amount: amtNum(it.amount),
              sort_order: ii,
            })),
        }))
        .filter((s) => s.title || s.items.length),
    };

    const parsed = opReportSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error("Lengkapi laporan", {
        description: parsed.error.issues[0]?.message,
      });
      return;
    }
    startTransition(async () => {
      const res =
        mode === "edit" && reportId
          ? await updateOpReport(reportId, parsed.data)
          : await createOpReport(parsed.data);
      if (!res.ok) {
        toast.error("Gagal menyimpan", { description: res.error });
        return;
      }
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* ignore */
      }
      toast.success(status === "Draft" ? "Draft disimpan" : "Laporan difinalkan", {
        description: res.demo ? "Mode demo — tidak tersimpan." : period,
      });
      const id = res.id && res.id !== "demo" ? res.id : null;
      router.push(id ? `/laporan/${id}` : "/laporan");
      router.refresh();
    });
  }

  return (
    <div className="flex min-h-full flex-col pb-24 md:pb-0">
      <Masthead
        eyebrow={mode === "edit" ? "LAPORAN · UBAH" : "LAPORAN · BARU"}
        title={mode === "edit" ? "Ubah Laporan" : "Buat Laporan Biaya"}
        actions={
          <>
            <button
              onClick={() => submit("Draft")}
              disabled={pending}
              className="text-[12px] font-bold tracking-[0.1em] text-meta hover:text-ink disabled:opacity-50"
            >
              SIMPAN DRAFT
            </button>
            <button
              onClick={() => submit("Final")}
              disabled={pending}
              className="bg-brand px-5 py-3 text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-brand-strong disabled:opacity-60"
            >
              FINALKAN
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-7 px-5 py-6 md:px-[34px]">
        {/* Header fields */}
        <div className="flex flex-col gap-5 sm:flex-row sm:gap-8">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="eyebrow text-[10px] tracking-[0.14em]">PERUSAHAAN</div>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="PT FAZ"
              className={uInput}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="eyebrow text-[10px] tracking-[0.14em] text-brand">PERIODE</div>
            <input
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="Juni 2026"
              className={uInput}
            />
          </div>
        </div>

        {/* Sections */}
        {sections.map((s, si) => (
          <div key={si} className="flex flex-col gap-3 border-t-2 border-ink pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="eyebrow text-[10px] tracking-[0.14em]">NAMA SEKSI</div>
                <input
                  value={s.title}
                  onChange={(e) => patchSection(si, { title: e.target.value })}
                  placeholder="BIAYA OPS FORKLIFT — KEGIATAN DI APS"
                  className="w-full border-b border-faint bg-transparent pb-1.5 text-[15px] font-bold text-ink outline-none focus:border-b-2 focus:border-brand placeholder:font-normal placeholder:text-meta"
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:w-56">
                <div className="eyebrow text-[10px] tracking-[0.14em]">LABEL SUBTOTAL</div>
                <input
                  value={s.subtotal_label}
                  onChange={(e) => patchSection(si, { subtotal_label: e.target.value })}
                  placeholder="Kegiatan APS"
                  className={uInput}
                />
              </div>
              <button
                onClick={() => removeSection(si)}
                className="self-start pb-1.5 text-[10px] font-bold tracking-[0.08em] text-meta hover:text-brand sm:self-end"
              >
                HAPUS SEKSI
              </button>
            </div>

            {/* Desktop item header */}
            <div className="mt-1 hidden grid-cols-[28px_1fr_88px_150px_150px_28px] gap-2 border-b border-rule pb-1 md:grid">
              {["NO", "DESKRIPSI", "QTY/SAT", "HARGA SATUAN", "JUMLAH", ""].map((h, i) => (
                <div
                  key={i}
                  className={cn(
                    "eyebrow text-[9px] tracking-[0.1em]",
                    i >= 3 && "text-right",
                    i === 2 && "text-center",
                  )}
                >
                  {h}
                </div>
              ))}
            </div>

            {s.items.map((it, ii) => (
              <div key={ii} className="flex flex-col gap-2 border-b border-rule pb-3 md:grid md:grid-cols-[28px_1fr_88px_150px_150px_28px] md:items-center md:gap-2 md:border-0 md:pb-0">
                <div className="hidden text-[12px] font-bold tabnum text-faint md:block">
                  {ii + 1}
                </div>
                <input
                  value={it.description}
                  onChange={(e) => patchItem(si, ii, { description: e.target.value })}
                  placeholder="Forklift 15 ton — … — Operator"
                  className={uInput}
                />
                <div className="grid grid-cols-2 gap-2 md:contents">
                  <input
                    value={it.qty ? `${it.qty}${it.unit ? " " + it.unit : ""}` : ""}
                    onChange={(e) => {
                      // Split "2 Shift" → qty "2", unit "Shift".
                      const raw = e.target.value.trim();
                      const m = raw.match(/^([\d.,]+)\s*(.*)$/);
                      if (m) patchItem(si, ii, { qty: m[1], unit: m[2] });
                      else patchItem(si, ii, { qty: "", unit: raw });
                    }}
                    placeholder="2 Shift"
                    className={cn(uInput, "md:text-center")}
                  />
                  <div className="flex items-baseline gap-1 border-b border-faint pb-1.5 focus-within:border-b-2 focus-within:border-brand md:justify-end">
                    <span className="text-[10px] font-bold text-meta">RP</span>
                    <input
                      inputMode="numeric"
                      value={amtShow(it.unit_price)}
                      onChange={(e) => patchItem(si, ii, { unit_price: digits(e.target.value) })}
                      placeholder="—"
                      className="w-full bg-transparent text-[14px] tabnum text-ink outline-none placeholder:text-meta md:text-right"
                    />
                  </div>
                </div>
                <div className="flex items-baseline gap-1 border-b border-faint pb-1.5 focus-within:border-b-2 focus-within:border-brand md:justify-end">
                  <span className="text-[10px] font-bold text-meta">RP</span>
                  <input
                    inputMode="numeric"
                    value={amtShow(it.amount)}
                    onChange={(e) => patchItem(si, ii, { amount: digits(e.target.value) })}
                    placeholder="0"
                    className="w-full bg-transparent text-[15px] font-bold tabnum text-ink outline-none placeholder:font-normal placeholder:text-meta md:text-right"
                  />
                </div>
                <button
                  onClick={() => removeItem(si, ii)}
                  aria-label="Hapus item"
                  className="self-start text-[16px] leading-none text-meta hover:text-brand md:justify-self-center"
                >
                  ×
                </button>
              </div>
            ))}

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => addItem(si)}
                className="text-[12px] font-bold tracking-[0.08em] text-brand hover:text-brand-strong"
              >
                + TAMBAH ITEM
              </button>
              <div className="text-[12px] tabnum">
                <span className="text-meta">Subtotal </span>
                <span className="font-extrabold text-ink">{formatRupiah(subtotalOf(s))}</span>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={addSection}
          className="self-start border border-ink px-4 py-2.5 text-[12px] font-bold tracking-[0.08em] text-ink hover:bg-ink hover:text-on-ink"
        >
          + TAMBAH SEKSI
        </button>

        {/* Notes */}
        <div className="flex flex-col gap-2 border-t border-rule pt-5">
          <div className="eyebrow text-[10px] tracking-[0.14em]">CATATAN</div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan tambahan (opsional)…"
            className="min-h-[52px] w-full resize-y border-b border-faint bg-transparent pb-2 text-[14px] leading-relaxed text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta"
          />
        </div>

        {/* Grand total */}
        <div className="flex items-center justify-between border-t-2 border-ink bg-ink px-4 py-3.5">
          <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-on-ink">
            Total Biaya Operasional
          </span>
          <span className="text-[22px] font-extrabold tabnum text-on-ink">
            {formatRupiah(grandTotal)}
          </span>
        </div>
      </div>

      {/* Mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t-2 border-ink bg-paper px-5 py-3 md:hidden">
        <button
          onClick={() => submit("Draft")}
          disabled={pending}
          className="text-[11.5px] font-bold tracking-[0.1em] text-meta disabled:opacity-50"
        >
          DRAFT
        </button>
        <button
          onClick={() => submit("Final")}
          disabled={pending}
          className="flex-1 bg-brand py-3.5 text-center text-[12px] font-bold tracking-[0.1em] text-on-ink disabled:opacity-60"
        >
          FINALKAN
        </button>
      </div>
    </div>
  );
}
