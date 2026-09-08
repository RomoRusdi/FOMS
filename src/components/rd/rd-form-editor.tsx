"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { RdLinesTable } from "@/components/rd/rd-lines-table";
import { RdLineSheet } from "@/components/rd/rd-line-sheet";
import {
  formatCommence,
  formatHours,
  formatNumber,
  formatVariance,
  toLocalDateTimeInput,
} from "@/lib/format";
import type { QtyUnit, RdFormLine, RdFormType, RdSection, RdStatus } from "@/lib/types";
import { rdFormSchema } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { createRdForm, updateRdForm } from "@/app/(app)/rd/baru/actions";

export interface LineDraft {
  section: RdSection;
  sort_order: number;
  estimated_commence: string; // datetime-local
  actual_commence: string; // datetime-local or ""
  cargo_owner: string;
  party_in_charge: string;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  qty: number;
  qty_unit: QtyUnit;
  driver_cbu: number;
  operator_hh: number;
  yard_men: number;
  mechanical_equipment: string;
  std_hours: number;
  realisation_hours: number;
}

export interface EditorInitial {
  formType: RdFormType;
  receivingInfoFrom: string;
  receivingInfoAt: string;
  deliveryInfoFrom: string;
  deliveryInfoAt: string;
  notes: string;
  lines: LineDraft[];
}

const TYPES: { value: RdFormType; label: string }[] = [
  { value: "Receiving", label: "Receiving" },
  { value: "Delivery", label: "Delivery" },
  { value: "Both", label: "Keduanya" },
];

const uInput = "field";

function toPreview(lines: LineDraft[]): RdFormLine[] {
  return lines.map((l, i) => ({
    id: `p-${l.section}-${i}`,
    form_id: "",
    section: l.section,
    sort_order: l.sort_order,
    estimated_commence: l.estimated_commence || null,
    actual_commence: l.actual_commence || null,
    cargo_owner: l.cargo_owner,
    party_in_charge: l.party_in_charge,
    contact_person: l.contact_person,
    contact_phone: l.contact_phone,
    contact_email: l.contact_email,
    qty: l.qty,
    qty_unit: l.qty_unit,
    driver_cbu: l.driver_cbu,
    operator_hh: l.operator_hh,
    yard_men: l.yard_men,
    mechanical_equipment: l.mechanical_equipment,
    std_hours: l.std_hours,
    realisation_hours: l.realisation_hours,
    variance_hours: Number((l.realisation_hours - l.std_hours).toFixed(2)),
    created_at: "",
  }));
}

export function RdFormEditor({
  mode,
  formId,
  initialNumber,
  initial,
}: {
  mode: "create" | "edit";
  formId?: string;
  initialNumber: string;
  initial: EditorInitial;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [formType, setFormType] = useState<RdFormType>(initial.formType);
  const [receivingInfoFrom, setReceivingInfoFrom] = useState(initial.receivingInfoFrom);
  const [receivingInfoAt, setReceivingInfoAt] = useState(initial.receivingInfoAt);
  const [deliveryInfoFrom, setDeliveryInfoFrom] = useState(initial.deliveryInfoFrom);
  const [deliveryInfoAt, setDeliveryInfoAt] = useState(initial.deliveryInfoAt);
  const [notes, setNotes] = useState(initial.notes);
  const [lines, setLines] = useState<LineDraft[]>(initial.lines);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSection, setSheetSection] = useState<RdSection>("receiving");
  const [editingKey, setEditingKey] = useState<number | null>(null); // index into `lines`

  const storageKey = `foms:rd:${mode === "edit" && formId ? formId : "new"}`;
  const hydrated = useRef(false);

  const needReceiving = formType === "Receiving" || formType === "Both";
  const needDelivery = formType === "Delivery" || formType === "Both";

  // Restore autosaved draft once on mount.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const s = JSON.parse(saved) as EditorInitial;
        setFormType(s.formType);
        setReceivingInfoFrom(s.receivingInfoFrom);
        setReceivingInfoAt(s.receivingInfoAt);
        setDeliveryInfoFrom(s.deliveryInfoFrom);
        setDeliveryInfoAt(s.deliveryInfoAt);
        setNotes(s.notes);
        setLines(s.lines ?? []);
        toast.info("Draft dipulihkan", {
          description: "Melanjutkan isian yang belum tersimpan.",
        });
      }
    } catch {
      /* ignore corrupt draft */
    }
    hydrated.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Default date/hr = now for active sections when still empty.
  useEffect(() => {
    if (needReceiving && !receivingInfoAt) setReceivingInfoAt(toLocalDateTimeInput());
    if (needDelivery && !deliveryInfoAt) setDeliveryInfoAt(toLocalDateTimeInput());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formType]);

  // Autosave on every change (after hydration).
  useEffect(() => {
    if (!hydrated.current) return;
    const snapshot: EditorInitial = {
      formType,
      receivingInfoFrom,
      receivingInfoAt,
      deliveryInfoFrom,
      deliveryInfoAt,
      notes,
      lines,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      /* quota / private mode — ignore */
    }
  }, [
    formType,
    receivingInfoFrom,
    receivingInfoAt,
    deliveryInfoFrom,
    deliveryInfoAt,
    notes,
    lines,
    storageKey,
  ]);

  function openNew(section: RdSection) {
    setSheetSection(section);
    setEditingKey(null);
    setSheetOpen(true);
  }
  function openEdit(index: number) {
    setSheetSection(lines[index].section);
    setEditingKey(index);
    setSheetOpen(true);
  }
  function saveLine(line: LineDraft) {
    setLines((prev) => {
      const next = editingKey === null ? [...prev, line] : prev.map((l, i) => (i === editingKey ? line : l));
      // Re-number sort_order within each section.
      const counts: Record<string, number> = { receiving: 0, delivery: 0 };
      return next.map((l) => ({ ...l, sort_order: counts[l.section]++ }));
    });
    setSheetOpen(false);
  }
  function deleteLine(index: number) {
    setLines((prev) => prev.filter((_, i) => i !== index));
  }

  function submit(status: RdStatus) {
    const active = lines.filter(
      (l) =>
        (l.section === "receiving" && needReceiving) ||
        (l.section === "delivery" && needDelivery),
    );
    const payload = {
      form_type: formType,
      receiving_info_from: needReceiving ? receivingInfoFrom : "",
      receiving_info_at: needReceiving ? receivingInfoAt : null,
      delivery_info_from: needDelivery ? deliveryInfoFrom : "",
      delivery_info_at: needDelivery ? deliveryInfoAt : null,
      status,
      notes,
      lines: active,
    };
    const parsed = rdFormSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error("Lengkapi form", { description: parsed.error.issues[0]?.message });
      return;
    }
    startTransition(async () => {
      const res =
        mode === "edit" && formId
          ? await updateRdForm(formId, parsed.data)
          : await createRdForm(parsed.data);
      if (!res.ok) {
        toast.error("Gagal menyimpan", { description: res.error });
        return;
      }
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* ignore */
      }
      const number = "number" in res ? res.number : initialNumber;
      toast.success(status === "Draft" ? "Draft disimpan" : "Form difinalkan", {
        description: `${number}${res.demo ? " · mode demo (tidak tersimpan)" : ""}`,
      });
      const id = "id" in res ? res.id : formId;
      router.push(mode === "edit" || (id && id !== "demo") ? `/rd/${id}` : "/rd");
      router.refresh();
    });
  }

  const previewLines = toPreview(lines);
  const editingLine = editingKey === null ? null : lines[editingKey];

  return (
    <div className="flex min-h-full flex-col pb-24 md:pb-0">
      <PageHeader
        back={{ href: "/rd", label: "Semua form R/D" }}
        title={mode === "edit" ? "Ubah Form R/D" : "Buat Form R/D"}
        subtitle={
          <span className="tabnum">
            {initialNumber} · {lines.length} baris
          </span>
        }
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
        {/* Type + number */}
        <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
              Jenis form
            </div>
            <div className="flex overflow-hidden rounded-lg border border-control">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setFormType(t.value)}
                  className={cn(
                    "px-4 py-2.5 text-[13px] font-bold transition-colors",
                    formType === t.value
                      ? "bg-ink text-on-ink"
                      : "text-meta hover:bg-shell hover:text-ink",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
              Nomor form
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-[19px] font-bold tabnum text-ink">
                {initialNumber}
              </span>
              <span className="chip chip-amber">Otomatis</span>
            </div>
          </div>
        </div>

        {needReceiving && (
          <Section
            title="Receiving"
            infoLabel="Receiving info from"
            infoFrom={receivingInfoFrom}
            onInfoFrom={setReceivingInfoFrom}
            infoAt={receivingInfoAt}
            onInfoAt={setReceivingInfoAt}
            lines={lines}
            section="receiving"
            onAdd={() => openNew("receiving")}
            onEdit={openEdit}
            onDelete={deleteLine}
          />
        )}

        {needDelivery && (
          <Section
            title="Delivery"
            infoLabel="Delivery info from"
            infoFrom={deliveryInfoFrom}
            onInfoFrom={setDeliveryInfoFrom}
            infoAt={deliveryInfoAt}
            onInfoAt={setDeliveryInfoAt}
            lines={lines}
            section="delivery"
            onAdd={() => openNew("delivery")}
            onEdit={openEdit}
            onDelete={deleteLine}
          />
        )}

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

        {/* Desktop live preview of the printed table */}
        {previewLines.length > 0 && (
          <div className="hidden flex-col gap-4 md:flex md:gap-[18px]">
            <div className="eyebrow text-[11px] tracking-[0.09em]">
              Pratinjau tabel
            </div>
            {needReceiving && (
              <RdLinesTable
                title="Tabel Receiving"
                lines={previewLines.filter((l) => l.section === "receiving")}
              />
            )}
            {needDelivery && (
              <RdLinesTable
                title="Tabel Delivery"
                lines={previewLines.filter((l) => l.section === "delivery")}
              />
            )}
          </div>
        )}
      </div>

      <RdLineSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        initial={editingLine}
        section={sheetSection}
        onSave={saveLine}
      />

      {/* Mobile sticky action bar (covers the tab bar) */}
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

function Section({
  title,
  infoLabel,
  infoFrom,
  onInfoFrom,
  infoAt,
  onInfoAt,
  lines,
  section,
  onAdd,
  onEdit,
  onDelete,
}: {
  title: string;
  infoLabel: string;
  infoFrom: string;
  onInfoFrom: (v: string) => void;
  infoAt: string;
  onInfoAt: (v: string) => void;
  lines: LineDraft[];
  section: RdSection;
  onAdd: () => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}) {
  // Entries with their absolute index into `lines`.
  const entries = lines
    .map((l, index) => ({ l, index }))
    .filter((e) => e.l.section === section);

  return (
    <div className="card flex flex-col gap-4 p-5">
      <div className="flex items-baseline gap-3">
        <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        <span className="eyebrow text-[11px] tracking-[0.08em]">
          {entries.length} baris
        </span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
            {infoLabel}
          </div>
          <input
            value={infoFrom}
            onChange={(e) => onInfoFrom(e.target.value)}
            placeholder="Nama importir / instansi"
            className={uInput}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
            Date / hr
          </div>
          <input
            type="datetime-local"
            value={infoAt}
            onChange={(e) => onInfoAt(e.target.value)}
            className={uInput}
          />
        </div>
      </div>

      {/* Entry rows */}
      <div className="flex flex-col">
        {entries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line bg-shell py-6 text-center text-[13px] text-meta">
            Belum ada baris. Tambah entri cargo owner pertama.
          </div>
        ) : (
          entries.map(({ l, index }, i) => {
            const variance = Number((l.realisation_hours - l.std_hours).toFixed(2));
            return (
              <div
                key={index}
                className="flex items-start justify-between gap-3 border-b border-hairline py-3 first:border-t first:border-t-hairline"
              >
                <button
                  onClick={() => onEdit(index)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-bold tabnum text-faint">
                      {i + 1}
                    </span>
                    <span className="truncate text-[15px] font-bold tracking-[-0.01em] text-ink">
                      {l.cargo_owner || "Tanpa nama"}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[11.5px] text-meta">
                    <span className="tabnum">
                      {formatNumber(l.qty)} {l.qty_unit}
                    </span>
                    <span className="tabnum">
                      STD {formatHours(l.std_hours)} → {formatHours(l.realisation_hours)} Hr
                    </span>
                    <span className="tabnum">{formatCommence(l.estimated_commence)}</span>
                  </div>
                </button>
                <div className="flex flex-none flex-col items-end gap-2">
                  <span
                    className={cn(
                      "text-[12.5px] font-extrabold tabnum",
                      variance > 0 ? "text-brand-strong" : "text-meta",
                    )}
                  >
                    {formatVariance(variance)}
                  </span>
                  <button
                    onClick={() => onDelete(index)}
                    aria-label="Hapus baris"
                    className="text-[12px] font-semibold text-meta transition-colors hover:text-danger"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <button onClick={onAdd} className="btn btn-outline btn-sm self-start">
        <Plus className="size-3.5" strokeWidth={2.4} />
        Tambah baris
      </button>
    </div>
  );
}
