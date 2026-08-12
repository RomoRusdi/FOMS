import {
  formatCommence,
  formatHours,
  formatNumber,
  formatVariance,
} from "@/lib/format";
import type { RdFormLine } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * R/D lines as a three-tier responsive table (PRD §4.3 / §4.4):
 *   < md   → cards (cargo owner, estimated commence, Qty, Selisih badge)
 *   md     → 9-col ringkas (No, Est, Act, Cargo, Party, Qty, STD, Realisation, Selisih)
 *   xl     → full 15-col with two-level grouped header
 * Plus a TOTAL row: Qty, Driver CBU, Operator HH, Yard men, STD, Realisation, Selisih.
 * Read-only — colours: Selisih is neutral when ≤ 0, vermillion when > 0.
 */

const XL = "hidden xl:table-cell"; // columns that only appear at ≥1280px

const th =
  "px-2.5 py-2 text-left align-bottom text-[9.5px] font-bold uppercase tracking-[0.08em] text-meta";
const td = "px-2.5 py-2.5 align-top text-[12.5px] leading-snug text-ink";
const num = "text-right tabnum";
const ctr = "text-center tabnum";

function varTone(v: number) {
  return v > 0 ? "text-brand" : "text-meta";
}

function Sum(lines: RdFormLine[], pick: (l: RdFormLine) => number) {
  return Number(lines.reduce((s, l) => s + pick(l), 0).toFixed(2));
}

function SelisihBadge({ v }: { v: number }) {
  return (
    <span
      className={cn(
        "inline-block text-[11px] font-extrabold tabnum",
        varTone(v),
      )}
    >
      {formatVariance(v)}
    </span>
  );
}

export function RdLinesTable({
  title,
  lines,
  className,
}: {
  title: string;
  lines: RdFormLine[];
  className?: string;
}) {
  const sorted = [...lines].sort((a, b) => a.sort_order - b.sort_order);
  const qtyUnit = sorted[0]?.qty_unit ?? "Unit";

  const totals = {
    qty: Sum(sorted, (l) => l.qty),
    driver: Sum(sorted, (l) => l.driver_cbu),
    operator: Sum(sorted, (l) => l.operator_hh),
    yard: Sum(sorted, (l) => l.yard_men),
    std: Sum(sorted, (l) => l.std_hours),
    real: Sum(sorted, (l) => l.realisation_hours),
    variance: Sum(sorted, (l) => l.variance_hours),
  };

  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-extrabold tracking-[-0.01em] text-ink">
          {title}
        </h3>
        <span className="eyebrow text-[10px] tracking-[0.16em]">
          {sorted.length} BARIS · QTY {formatNumber(totals.qty)} {qtyUnit}
        </span>
      </div>

      {sorted.length === 0 ? (
        <div className="border-y border-rule py-6 text-center text-[12.5px] text-meta">
          Belum ada baris untuk section ini.
        </div>
      ) : (
        <>
          {/* md + xl: table */}
          <div className="hidden md:block">
            <table className="w-full border-collapse">
              <thead>
                {/* group header — xl only */}
                <tr className="hidden border-b border-rule xl:table-row">
                  <th className={cn(th, "border-b-0")} />
                  <th colSpan={2} className={cn(th, "text-center")}>
                    Jadwal
                  </th>
                  <th colSpan={4} className={cn(th, "text-center")}>
                    Pihak
                  </th>
                  <th colSpan={1} className={cn(th, "text-center")}>
                    Muatan
                  </th>
                  <th colSpan={4} className={cn(th, "text-center")}>
                    Tenaga &amp; alat
                  </th>
                  <th colSpan={3} className={cn(th, "text-center")}>
                    Waktu (Hr)
                  </th>
                </tr>
                <tr className="border-b-2 border-ink">
                  <th className={cn(th, "w-[34px] text-center")}>No.</th>
                  <th className={th}>Est. commence</th>
                  <th className={th}>Act. commence</th>
                  <th className={th}>Cargo owner</th>
                  <th className={th}>Party in charge</th>
                  <th className={cn(th, XL)}>Contact person</th>
                  <th className={cn(th, XL)}>Tlp. / Email</th>
                  <th className={cn(th, "text-right")}>Qty</th>
                  <th className={cn(th, XL, "text-center")}>Driver CBU</th>
                  <th className={cn(th, XL, "text-center")}>Operator HH</th>
                  <th className={cn(th, XL, "text-center")}>Yard men</th>
                  <th className={cn(th, XL)}>Mech. equipment</th>
                  <th className={cn(th, "text-right")}>STD</th>
                  <th className={cn(th, "text-right")}>Realis.</th>
                  <th className={cn(th, "text-right")}>Selisih</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((l, i) => (
                  <tr key={l.id} className="border-b border-rule">
                    <td className={cn(td, "text-center font-bold text-faint")}>
                      {i + 1}
                    </td>
                    <td className={cn(td, "text-meta")}>
                      {formatCommence(l.estimated_commence)}
                    </td>
                    <td className={cn(td, "text-meta")}>
                      {formatCommence(l.actual_commence)}
                    </td>
                    <td className={cn(td, "font-semibold")}>
                      {l.cargo_owner || "—"}
                    </td>
                    <td className={td}>{l.party_in_charge || "—"}</td>
                    <td className={cn(td, XL)}>{l.contact_person || "—"}</td>
                    <td className={cn(td, XL, "text-meta")}>
                      {[l.contact_phone, l.contact_email]
                        .filter(Boolean)
                        .join(" / ") || "—"}
                    </td>
                    <td className={cn(td, num, "font-bold")}>
                      {formatNumber(l.qty)}
                    </td>
                    <td className={cn(td, XL, ctr)}>{l.driver_cbu}</td>
                    <td className={cn(td, XL, ctr)}>{l.operator_hh}</td>
                    <td className={cn(td, XL, ctr)}>{l.yard_men}</td>
                    <td className={cn(td, XL, "text-meta")}>
                      {l.mechanical_equipment || "—"}
                    </td>
                    <td className={cn(td, num)}>{formatHours(l.std_hours)}</td>
                    <td className={cn(td, num)}>
                      {formatHours(l.realisation_hours)}
                    </td>
                    <td className={cn(td, num, "font-bold", varTone(l.variance_hours))}>
                      {formatVariance(l.variance_hours)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink">
                  <td className={cn(td, "font-extrabold")} />
                  <td className={cn(td, "eyebrow text-[10px]")}>Total</td>
                  <td className={td} />
                  <td className={td} />
                  <td className={td} />
                  <td className={cn(td, XL)} />
                  <td className={cn(td, XL)} />
                  <td className={cn(td, num, "font-extrabold")}>
                    {formatNumber(totals.qty)}
                  </td>
                  <td className={cn(td, XL, ctr, "font-extrabold")}>
                    {totals.driver}
                  </td>
                  <td className={cn(td, XL, ctr, "font-extrabold")}>
                    {totals.operator}
                  </td>
                  <td className={cn(td, XL, ctr, "font-extrabold")}>
                    {totals.yard}
                  </td>
                  <td className={cn(td, XL)} />
                  <td className={cn(td, num, "font-extrabold")}>
                    {formatHours(totals.std)}
                  </td>
                  <td className={cn(td, num, "font-extrabold")}>
                    {formatHours(totals.real)}
                  </td>
                  <td className={cn(td, num, "font-extrabold", varTone(totals.variance))}>
                    {formatVariance(totals.variance)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* < md: cards */}
          <div className="md:hidden">
            {sorted.map((l, i) => (
              <details key={l.id} className="group border-b border-rule py-3">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[11px] font-bold tabnum text-faint">
                        {i + 1}
                      </span>
                      <span className="truncate text-[15px] font-bold tracking-[-0.01em] text-ink">
                        {l.cargo_owner || "—"}
                      </span>
                    </div>
                    <div className="mt-1 text-[11.5px] text-meta">
                      {formatCommence(l.estimated_commence)}
                    </div>
                  </div>
                  <div className="flex flex-none flex-col items-end gap-1">
                    <span className="text-[13px] font-extrabold tabnum text-ink">
                      {formatNumber(l.qty)}{" "}
                      <span className="text-[10px] font-bold text-meta">
                        {l.qty_unit}
                      </span>
                    </span>
                    <SelisihBadge v={l.variance_hours} />
                  </div>
                </summary>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                  <Detail label="Party in charge" value={l.party_in_charge} />
                  <Detail label="Actual commence" value={formatCommence(l.actual_commence)} />
                  <Detail label="Contact" value={l.contact_person} />
                  <Detail
                    label="Tlp. / Email"
                    value={[l.contact_phone, l.contact_email].filter(Boolean).join(" / ")}
                  />
                  <Detail label="Driver CBU" value={String(l.driver_cbu)} />
                  <Detail label="Operator HH" value={String(l.operator_hh)} />
                  <Detail label="Yard men" value={String(l.yard_men)} />
                  <Detail label="Mech. equipment" value={l.mechanical_equipment} />
                  <Detail label="STD (Hr)" value={formatHours(l.std_hours)} />
                  <Detail label="Realisation (Hr)" value={formatHours(l.realisation_hours)} />
                </dl>
              </details>
            ))}
            {/* totals card */}
            <div className="flex items-center justify-between border-b-2 border-t border-ink py-3">
              <span className="eyebrow text-[10px] tracking-[0.16em]">
                Total {sorted.length} baris
              </span>
              <div className="flex items-baseline gap-4">
                <span className="text-[13px] font-extrabold tabnum text-ink">
                  {formatNumber(totals.qty)} {qtyUnit}
                </span>
                <span className="text-[12px] font-bold tabnum text-meta">
                  {formatHours(totals.std)}→{formatHours(totals.real)} Hr
                </span>
                <SelisihBadge v={totals.variance} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-faint">
        {label}
      </dt>
      <dd className="truncate text-ink">{value || "—"}</dd>
    </div>
  );
}
