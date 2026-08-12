"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { formatVariance, toLocalDateTimeInput } from "@/lib/format";
import type { QtyUnit, RdSection } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { LineDraft } from "./rd-form-editor";

const uInput =
  "w-full border-b border-faint bg-transparent pb-2 text-[15px] text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta";
const uLabel = "eyebrow text-[10px] tracking-[0.14em]";

/** Internal buffer: numeric text fields kept as strings for smooth typing. */
interface Buf {
  estimated_commence: string;
  actual_commence: string;
  cargo_owner: string;
  party_in_charge: string;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  qty: string;
  qty_unit: QtyUnit;
  driver_cbu: number;
  operator_hh: number;
  yard_men: number;
  mechanical_equipment: string;
  std_hours: string;
  realisation_hours: string;
}

function numToStr(n: number) {
  return n ? String(n) : "";
}
function parseNum(s: string) {
  const n = parseFloat(s.replace(",", "."));
  return isNaN(n) ? 0 : n;
}

function seed(initial: LineDraft | null): Buf {
  if (initial) {
    return {
      estimated_commence: initial.estimated_commence,
      actual_commence: initial.actual_commence,
      cargo_owner: initial.cargo_owner,
      party_in_charge: initial.party_in_charge,
      contact_person: initial.contact_person,
      contact_phone: initial.contact_phone,
      contact_email: initial.contact_email,
      qty: numToStr(initial.qty),
      qty_unit: initial.qty_unit,
      driver_cbu: initial.driver_cbu,
      operator_hh: initial.operator_hh,
      yard_men: initial.yard_men,
      mechanical_equipment: initial.mechanical_equipment,
      std_hours: numToStr(initial.std_hours),
      realisation_hours: numToStr(initial.realisation_hours),
    };
  }
  return {
    estimated_commence: toLocalDateTimeInput(),
    actual_commence: "",
    cargo_owner: "",
    party_in_charge: "",
    contact_person: "",
    contact_phone: "",
    contact_email: "",
    qty: "",
    qty_unit: "Unit",
    driver_cbu: 0,
    operator_hh: 0,
    yard_men: 0,
    mechanical_equipment: "",
    std_hours: "",
    realisation_hours: "",
  };
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-t border-rule pt-4">
      <div className="eyebrow text-[10px] tracking-[0.18em]">{title}</div>
      {children}
    </div>
  );
}

function Stepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  const set = (n: number) => onChange(Math.max(0, Math.min(999, n)));
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className={uLabel}>{label}</div>
      <div className="flex items-center gap-1 border-b border-faint pb-1">
        <button
          type="button"
          aria-label={`Kurangi ${label}`}
          onClick={() => set(value - 1)}
          className="flex size-9 flex-none items-center justify-center text-[20px] font-light text-ink"
        >
          −
        </button>
        <input
          inputMode="numeric"
          value={value}
          onChange={(e) => set(parseInt(e.target.value.replace(/\D/g, ""), 10) || 0)}
          className="w-full min-w-0 bg-transparent text-center text-[17px] font-bold tabnum text-ink outline-none"
        />
        <button
          type="button"
          aria-label={`Tambah ${label}`}
          onClick={() => set(value + 1)}
          className="flex size-9 flex-none items-center justify-center text-[20px] font-light text-ink"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function RdLineSheet({
  open,
  onOpenChange,
  initial,
  section,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initial: LineDraft | null;
  section: RdSection;
  onSave: (line: LineDraft) => void;
}) {
  const [b, setB] = useState<Buf>(() => seed(initial));
  const set = (patch: Partial<Buf>) => setB((p) => ({ ...p, ...patch }));

  // Re-seed each time the sheet opens (new or edit).
  useEffect(() => {
    if (open) setB(seed(initial));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const variance = parseNum(b.realisation_hours) - parseNum(b.std_hours);
  const commenceLabel = section === "delivery" ? "Commence Delivery" : "Commence Receiving";

  function save() {
    if (!b.cargo_owner.trim()) {
      toast.error("Cargo owner wajib diisi");
      return;
    }
    if (!b.estimated_commence) {
      toast.error("Estimasi commence wajib diisi");
      return;
    }
    onSave({
      section,
      sort_order: 0, // editor assigns order per section
      estimated_commence: b.estimated_commence,
      actual_commence: b.actual_commence,
      cargo_owner: b.cargo_owner.trim(),
      party_in_charge: b.party_in_charge.trim(),
      contact_person: b.contact_person.trim(),
      contact_phone: b.contact_phone.trim(),
      contact_email: b.contact_email.trim(),
      qty: parseNum(b.qty),
      qty_unit: b.qty_unit,
      driver_cbu: b.driver_cbu,
      operator_hh: b.operator_hh,
      yard_men: b.yard_men,
      mechanical_equipment: b.mechanical_equipment.trim(),
      std_hours: parseNum(b.std_hours),
      realisation_hours: parseNum(b.realisation_hours),
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[90dvh] gap-0 rounded-none border-t-2 border-ink bg-paper p-0 text-ink"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-ink px-5 py-4">
          <div>
            <div className="eyebrow text-[10px] tracking-[0.2em]">
              {initial ? "UBAH BARIS" : "TAMBAH BARIS"} · {section === "delivery" ? "DELIVERY" : "RECEIVING"}
            </div>
            <div className="mt-1 text-[20px] font-extrabold tracking-[-0.02em]">
              Entri {b.cargo_owner.trim() || "baru"}
            </div>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="text-[11px] font-bold tracking-[0.1em] text-meta hover:text-ink"
          >
            TUTUP
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex flex-col gap-5 overflow-y-auto px-5 py-5">
          <Group title={`JADWAL · ${commenceLabel.toUpperCase()}`}>
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={uLabel}>ESTIMATED COMMENCE *</div>
                <input
                  type="datetime-local"
                  value={b.estimated_commence}
                  onChange={(e) => set({ estimated_commence: e.target.value })}
                  className={uInput}
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={uLabel}>ACTUAL COMMENCE</div>
                <input
                  type="datetime-local"
                  value={b.actual_commence}
                  onChange={(e) => set({ actual_commence: e.target.value })}
                  className={uInput}
                />
              </div>
            </div>
          </Group>

          <Group title="PIHAK">
            <div className="flex flex-col gap-1.5">
              <div className={cn(uLabel, "text-brand")}>NOMINATED CARGO OWNER *</div>
              <input
                value={b.cargo_owner}
                onChange={(e) => set({ cargo_owner: e.target.value })}
                placeholder="PT Astra Daihatsu Motor"
                className={uInput}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className={uLabel}>PARTY IN CHARGE (FORWARDER/IMPORTIR/PPJK)</div>
              <input
                value={b.party_in_charge}
                onChange={(e) => set({ party_in_charge: e.target.value })}
                placeholder="PT Agility International"
                className={uInput}
              />
            </div>
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={uLabel}>CONTACT PERSON</div>
                <input
                  value={b.contact_person}
                  onChange={(e) => set({ contact_person: e.target.value })}
                  placeholder="Nama kontak"
                  className={uInput}
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={uLabel}>TELEPON</div>
                <input
                  type="tel"
                  inputMode="tel"
                  value={b.contact_phone}
                  onChange={(e) => set({ contact_phone: e.target.value })}
                  placeholder="0812-…"
                  className={uInput}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className={uLabel}>EMAIL</div>
              <input
                type="email"
                inputMode="email"
                value={b.contact_email}
                onChange={(e) => set({ contact_email: e.target.value })}
                placeholder="nama@perusahaan.co.id"
                className={uInput}
              />
            </div>
          </Group>

          <Group title="VOLUME & TENAGA">
            <div className="flex items-end gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={uLabel}>QTY</div>
                <input
                  inputMode="decimal"
                  value={b.qty}
                  onChange={(e) => set({ qty: e.target.value })}
                  placeholder="0"
                  className="w-full border-b border-faint bg-transparent pb-2 text-[22px] font-extrabold tabnum text-ink outline-none focus:border-b-2 focus:border-brand placeholder:font-normal placeholder:text-meta"
                />
              </div>
              <div className="flex flex-none overflow-hidden border border-line">
                {(["Unit", "Parts"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => set({ qty_unit: u })}
                    className={cn(
                      "px-3.5 py-2.5 text-[11px] font-bold tracking-[0.06em]",
                      b.qty_unit === u ? "bg-ink text-on-ink" : "text-meta",
                    )}
                  >
                    {u.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4">
              <Stepper label="DRIVER CBU" value={b.driver_cbu} onChange={(n) => set({ driver_cbu: n })} />
              <Stepper label="OPERATOR HH" value={b.operator_hh} onChange={(n) => set({ operator_hh: n })} />
              <Stepper label="YARD MEN" value={b.yard_men} onChange={(n) => set({ yard_men: n })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className={uLabel}>MECHANICAL EQUIPMENT</div>
              <input
                value={b.mechanical_equipment}
                onChange={(e) => set({ mechanical_equipment: e.target.value })}
                placeholder="Head truck, forklift 3 ton"
                className={uInput}
              />
            </div>
          </Group>

          <Group title="WAKTU KERJA (HR)">
            <div className="flex items-end gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={uLabel}>STD (HR)</div>
                <input
                  inputMode="decimal"
                  value={b.std_hours}
                  onChange={(e) => set({ std_hours: e.target.value })}
                  placeholder="0"
                  className="w-full border-b border-faint bg-transparent pb-2 text-[19px] font-bold tabnum text-ink outline-none focus:border-b-2 focus:border-brand placeholder:font-normal placeholder:text-meta"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={uLabel}>REALISATION (HR)</div>
                <input
                  inputMode="decimal"
                  value={b.realisation_hours}
                  onChange={(e) => set({ realisation_hours: e.target.value })}
                  placeholder="0"
                  className="w-full border-b border-faint bg-transparent pb-2 text-[19px] font-bold tabnum text-ink outline-none focus:border-b-2 focus:border-brand placeholder:font-normal placeholder:text-meta"
                />
              </div>
              <div className="flex flex-none flex-col items-end gap-1.5 pb-2">
                <div className={uLabel}>SELISIH</div>
                <div
                  className={cn(
                    "text-[19px] font-extrabold tabnum",
                    variance > 0 ? "text-brand" : "text-meta",
                  )}
                >
                  {formatVariance(variance)}
                </div>
              </div>
            </div>
          </Group>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 border-t-2 border-ink px-5 py-3">
          <button
            onClick={() => onOpenChange(false)}
            className="text-[11.5px] font-bold tracking-[0.1em] text-meta hover:text-ink"
          >
            BATAL
          </button>
          <button
            onClick={save}
            className="flex-1 bg-brand py-3.5 text-center text-[12px] font-bold tracking-[0.1em] text-on-ink hover:bg-brand-strong"
          >
            {initial ? "PERBARUI BARIS" : "SIMPAN BARIS"}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
