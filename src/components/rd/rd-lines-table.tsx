import {
  formatCommence,
  formatHours,
  formatNumber,
  formatVariance,
} from "@/lib/format";
import type { RdFormLine } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * R/D lines as a three-tier responsive table (PRD §4.3 / §4.4), inside a card:
 *   < md   → stacked rows (cargo owner, estimated commence, Qty, Selisih)
 *   md     → 9-col ringkas (No, Est, Act, Cargo, Party, Qty, STD, Realisation, Selisih)
 *   xl     → full 15-col with two-level grouped header
 * Plus a TOTAL row: Qty, Driver CBU, Operator HH, Yard men, STD, Realisation, Selisih.
 * Read-only — Selisih is neutral when ≤ 0, amber when > 0.
 */

const XL = "hidden xl:table-cell"; // columns that only appear at ≥1280px

const th =
  "px-2.5 py-2.5 text-left align-bottom text-[10.5px] font-bold uppercase tracking-[0.06em] text-meta";
const td = "px-2.5 py-3 align-top text-[12.5px] leading-snug text-ink";
const num = "text-right tabnum";
const ctr = "text-center tabnum";

function varTone(v: number) {
  return v > 0 ? "text-brand-strong" : "text-meta";
}

function Sum(lines: RdFormLine[], pick: (l: RdFormLine) => number) {
  return Number(lines.reduce((s, l) => s + pick(l), 0).toFixed(2));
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
    <div className={cn("card min-w-0 overflow-hidden", className)}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-divider px-4 py-3.5 md:px-[22px] md:py-4">
        <h3 className="text-[15.5px] font-bold tracking-[-0.01em] text-ink md:text-[16px]">
          {title}
        </h3>
        <span className="eyebrow text-[11px] tracking-[0.08em] md:text-[12.5px]">
          {sorted.length} baris · qty {formatNumber(totals.qty)} {qtyUnit}
        </span>
      </div>

      {sorted.length === 0 ? (
        <div className="px-4 py-8 text-center text-[13px] text-meta">
          Belum ada baris untuk section ini.
        </div>
      ) : (
        <>
          {/* md + xl: table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse">
              <thead>
                {/* group header — xl only */}
                <tr className="hidden bg-shell xl:table-row">
                  <th className={cn(th, "border-b border-divider")} />
                  <th
                    colSpan={2}
                    className={cn(th, "border-b border-divider text-center")}
                  >
                    Jadwal
                  </th>
                  <th
                    colSpan={4}
                    className={cn(th, "border-b border-divider text-center")}
                  >
                    Pihak
                  </th>
                  <th
                    colSpan={1}
                    className={cn(th, "border-b border-divider text-center")}
                  >
                    Muatan
                  </th>
                  <th
                    colSpan={4}
                    className={cn(th, "border-b border-divider text-center")}
                  >
                    Tenaga &amp; alat
                  </th>
                  <th
                    colSpan={3}
                    className={cn(
                      th,
                      "border-b border-divider bg-brand-tint text-center text-brand-strong",
                    )}
                  >
                    Waktu (Hr)
                  </th>
                </tr>
                <tr className="border-b border-line bg-shell">
                  <th className={cn(th, "w-[42px] text-center")}>No.</th>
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
                  <tr key={l.id} className="border-b border-hairline">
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
                    <td
                      className={cn(td, num, "font-bold", varTone(l.variance_hours))}
                    >
                      {formatVariance(l.variance_hours)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line bg-shell">
                  <td className={td} />
                  <td
                    colSpan={4}
                    className={cn(
                      td,
                      "text-[11px] font-bold uppercase tracking-[0.1em] text-meta",
                    )}
                  >
                    Total {title.replace("Tabel ", "").toLowerCase()}
                  </td>
                  <td className={cn(td, XL)} />
                  <td className={cn(td, XL)} />
                  <td className={cn(td, num, "text-[13px] font-extrabold")}>
                    {formatNumber(totals.qty)}
                  </td>
                  <td className={cn(td, XL, ctr, "text-[13px] font-extrabold")}>
                    {totals.driver}
                  </td>
                  <td className={cn(td, XL, ctr, "text-[13px] font-extrabold")}>
                    {totals.operator}
                  </td>
                  <td className={cn(td, XL, ctr, "text-[13px] font-extrabold")}>
                    {totals.yard}
                  </td>
                  <td className={cn(td, XL)} />
                  <td className={cn(td, num, "text-[13px] font-extrabold")}>
                    {formatHours(totals.std)}
                  </td>
                  <td className={cn(td, num, "text-[13px] font-extrabold")}>
                    {formatHours(totals.real)}
                  </td>
                  <td
                    className={cn(
                      td,
                      num,
                      "text-[13px] font-extrabold",
                      varTone(totals.variance),
                    )}
                  >
                    {formatVariance(totals.variance)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* < md: expandable rows */}
          <div className="md:hidden">
            {sorted.map((l, i) => (
              <details key={l.id} className="group border-b border-hairline px-4 py-3">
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
                      Est. {formatCommence(l.estimated_commence)}
                    </div>
                  </div>
                  <div className="flex flex-none flex-col items-end gap-1">
                    <span className="text-[14px] font-extrabold tabnum text-ink">
                      {formatNumber(l.qty)}{" "}
                      <span className="text-[10.5px] font-bold text-meta">
                        {l.qty_unit}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "text-[12px] font-extrabold tabnum",
                        varTone(l.variance_hours),
                      )}
                    >
                      {formatVariance(l.variance_hours)}
                    </span>
                  </div>
                </summary>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-hairline pt-3 text-[12.5px]">
                  <Detail label="Party in charge" value={l.party_in_charge} />
                  <Detail
                    label="Actual commence"
                    value={formatCommence(l.actual_commence)}
                  />
                  <Detail label="Contact" value={l.contact_person} />
                  <Detail
                    label="Tlp. / Email"
                    value={[l.contact_phone, l.contact_email]
                      .filter(Boolean)
                      .join(" / ")}
                  />
                  <Detail
                    label="Driver / Oper. / Yard"
                    value={`${l.driver_cbu} / ${l.operator_hh} / ${l.yard_men}`}
                  />
                  <Detail
                    label="STD → realisasi"
                    value={`${formatHours(l.std_hours)} → ${formatHours(l.realisation_hours)} Hr`}
                  />
                  <Detail
                    label="Mech. equipment"
                    value={l.mechanical_equipment}
                    wide
                  />
                </dl>
              </details>
            ))}

            {/* totals bar */}
            <div className="flex items-center justify-between gap-3 bg-shell px-4 py-3">
              <span className="eyebrow text-[11px] tracking-[0.08em]">
                Total {sorted.length} baris
              </span>
              <div className="flex items-baseline gap-3">
                <span className="text-[13px] font-extrabold tabnum text-ink">
                  {formatNumber(totals.qty)} {qtyUnit}
                </span>
                <span className="text-[12px] tabnum text-meta">
                  {formatHours(totals.std)}→{formatHours(totals.real)} Hr
                </span>
                <span
                  className={cn(
                    "text-[12px] font-extrabold tabnum",
                    varTone(totals.variance),
                  )}
                >
                  {formatVariance(totals.variance)}
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={cn("min-w-0", wide && "col-span-2")}>
      <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-faint">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-ink">{value || "—"}</dd>
    </div>
  );
}
