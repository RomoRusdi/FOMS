"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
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

const uInput = "field";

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
      <PageHeader
        back={{ href: "/laporan", label: "Semua laporan" }}
        title={mode === "edit" ? "Ubah Laporan Biaya" : "Buat Laporan Biaya"}
        subtitle={`${sections.length} seksi · ${formatRupiah(grandTotal)}`}
        desktopActionsOnly
        actions={
          <>
            <button
              onClick={() => submit("Draft")}
              disabled={pending}
              className="btn btn-outline"
            >
              Simpan draft
            </button>
            <button
              onClick={() => submit("Final")}
              disabled={pending}
              className="btn btn-primary"
            >
              Finalkan
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8">
        {/* Header fields */}
        <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
              Perusahaan
            </div>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="PT FAZ"
              className={uInput}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
              Periode
            </div>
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
          <div key={si} className="card flex flex-col gap-3 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
                  Nama seksi
                </div>
                <input
                  value={s.title}
                  onChange={(e) => patchSection(si, { title: e.target.value })}
                  placeholder="Biaya ops forklift — kegiatan di APS"
                  className={cn(uInput, "font-semibold")}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:w-56">
                <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
                  Label subtotal
                </div>
                <input
                  value={s.subtotal_label}
                  onChange={(e) => patchSection(si, { subtotal_label: e.target.value })}
                  placeholder="Kegiatan APS"
                  className={uInput}
                />
              </div>
              <button
                onClick={() => removeSection(si)}
                className="btn btn-outline btn-sm self-start text-meta hover:text-danger sm:self-end"
              >
                <Trash2 className="size-3.5" strokeWidth={2.2} />
                Hapus seksi
              </button>
            </div>

            {/* Desktop item header */}
            <div className="mt-1 hidden grid-cols-[28px_1fr_100px_150px_150px_32px] gap-2 border-b border-line pb-2 md:grid">
              {["No", "Deskripsi", "Qty/sat", "Harga satuan", "Jumlah", ""].map(
                (h, i) => (
                  <div
                    key={i}
                    className={cn(
                      "eyebrow text-[10.5px] tracking-[0.08em]",
                      i >= 3 && "text-right",
                      i === 2 && "text-center",
                    )}
                  >
                    {h}
                  </div>
                ),
              )}
            </div>

            {s.items.map((it, ii) => (
              <div
                key={ii}
                className="flex flex-col gap-2 border-b border-hairline pb-3 md:grid md:grid-cols-[28px_1fr_100px_150px_150px_32px] md:items-center md:gap-2 md:border-0 md:pb-0"
              >
                <div className="hidden text-[12.5px] font-bold tabnum text-faint md:block">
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
                  <div className="field flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-faint">Rp</span>
                    <input
                      inputMode="numeric"
                      value={amtShow(it.unit_price)}
                      onChange={(e) => patchItem(si, ii, { unit_price: digits(e.target.value) })}
                      placeholder="—"
                      className="w-full bg-transparent text-[14px] tabnum text-ink outline-none placeholder:text-faint md:text-right"
                    />
                  </div>
                </div>
                <div className="field flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-faint">Rp</span>
                  <input
                    inputMode="numeric"
                    value={amtShow(it.amount)}
                    onChange={(e) => patchItem(si, ii, { amount: digits(e.target.value) })}
                    placeholder="0"
                    className="w-full bg-transparent text-[14.5px] font-bold tabnum text-ink outline-none placeholder:font-normal placeholder:text-faint md:text-right"
                  />
                </div>
                <button
                  onClick={() => removeItem(si, ii)}
                  aria-label="Hapus item"
                  className="flex size-8 items-center justify-center self-start rounded-md text-meta transition-colors hover:bg-danger-soft hover:text-danger md:justify-self-center md:self-center"
                >
                  <X className="size-4" strokeWidth={2.2} />
                </button>
              </div>
            ))}

            <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <button
                onClick={() => addItem(si)}
                className="btn btn-outline btn-sm"
              >
                <Plus className="size-3.5" strokeWidth={2.4} />
                Tambah item
              </button>
              <div className="text-[13px] tabnum">
                <span className="text-meta">Subtotal </span>
                <span className="font-extrabold text-ink">
                  {formatRupiah(subtotalOf(s))}
                </span>
              </div>
            </div>
          </div>
        ))}

        <button onClick={addSection} className="btn btn-outline self-start">
          <Plus className="size-4" strokeWidth={2.4} />
          Tambah seksi
        </button>

        {/* Notes */}
        <div className="card flex flex-col gap-2 p-5">
          <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
            Catatan
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan tambahan (opsional)…"
            className="field min-h-[76px] resize-y leading-relaxed"
          />
        </div>

        {/* Grand total */}
        <div className="flex items-center justify-between gap-3 rounded-[10px] bg-ink px-5 py-4">
          <span className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-on-ink md:text-[13px]">
            Total biaya operasional
          </span>
          <span className="text-[20px] font-extrabold tabnum text-on-ink md:text-[22px]">
            {formatRupiah(grandTotal)}
          </span>
        </div>
      </div>

      {/* Mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2.5 border-t border-line bg-surface px-5 pb-5 pt-3 shadow-[0_-4px_16px_-8px_rgba(15,23,42,0.25)] md:hidden">
        <button
          onClick={() => submit("Draft")}
          disabled={pending}
          className="btn btn-outline flex-none"
        >
          Draft
        </button>
        <button
          onClick={() => submit("Final")}
          disabled={pending}
          className="btn btn-primary flex-1"
        >
          Finalkan
        </button>
      </div>
    </div>
  );
}
