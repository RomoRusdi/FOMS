import { formatNumber, formatRupiah } from "@/lib/format";
import type { OpReport, OpReportItem, OpReportSection } from "@/lib/types";

function qtyUnit(it: OpReportItem): string {
  if (it.qty == null) return it.unit || "—";
  return it.unit ? `${formatNumber(it.qty)} ${it.unit}` : formatNumber(it.qty);
}

const subtotalOf = (s: OpReportSection) =>
  s.items.reduce((n, i) => n + i.amount, 0);

const COLS = "grid grid-cols-[34px_1fr_96px_120px_130px] gap-3";

export function OpReportTable({ report }: { report: OpReport }) {
  const sections = [...(report.sections ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const grandTotal = sections.reduce((n, s) => n + subtotalOf(s), 0);

  return (
    <div className="min-w-0">
      {/* Desktop header */}
      <div
        className={`${COLS} eyebrow hidden border-b-2 border-ink py-2.5 text-[10.5px] tracking-[0.16em] md:grid`}
      >
        <div>NO</div>
        <div>DESKRIPSI</div>
        <div className="text-center">QTY / SATUAN</div>
        <div className="text-right">HARGA SATUAN</div>
        <div className="text-right">JUMLAH</div>
      </div>

      {sections.map((s) => {
        const items = [...s.items].sort((a, b) => a.sort_order - b.sort_order);
        return (
          <div key={s.id}>
            {/* Section banner */}
            <div className="mt-4 bg-ink px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-on-ink first:mt-0">
              {s.title || "Seksi"}
            </div>

            {/* Desktop rows */}
            <div className="hidden md:block">
              {items.map((it, i) => (
                <div key={it.id} className={`${COLS} border-b border-rule py-2.5`}>
                  <div className="text-[12px] font-bold tabnum text-faint">
                    {i + 1}
                  </div>
                  <div className="text-[13.5px] text-ink">{it.description}</div>
                  <div className="text-center text-[13px] tabnum text-body">
                    {qtyUnit(it)}
                  </div>
                  <div className="text-right text-[13px] tabnum text-body">
                    {it.unit_price != null ? formatRupiah(it.unit_price) : "—"}
                  </div>
                  <div className="text-right text-[13.5px] font-bold tabnum text-ink">
                    {formatRupiah(it.amount)}
                  </div>
                </div>
              ))}
              <div className={`${COLS} border-b-2 border-ink bg-surface-2 py-2.5`}>
                <div className="col-span-4 text-right text-[12px] font-bold uppercase tracking-[0.08em] text-ink">
                  Subtotal {s.subtotal_label || s.title}
                </div>
                <div className="text-right text-[14px] font-extrabold tabnum text-ink">
                  {formatRupiah(subtotalOf(s))}
                </div>
              </div>
            </div>

            {/* Mobile rows */}
            <div className="md:hidden">
              {items.map((it, i) => (
                <div key={it.id} className="border-b border-rule py-2.5">
                  <div className="flex items-start gap-2">
                    <span className="text-[11px] font-bold tabnum text-faint">
                      {i + 1}
                    </span>
                    <span className="flex-1 text-[13.5px] leading-snug text-ink">
                      {it.description}
                    </span>
                    <span className="text-[13.5px] font-bold tabnum text-ink">
                      {formatRupiah(it.amount)}
                    </span>
                  </div>
                  {(it.qty != null || it.unit_price != null) && (
                    <div className="mt-1 pl-5 text-[11.5px] tabnum text-meta">
                      {qtyUnit(it)}
                      {it.unit_price != null
                        ? ` · @ ${formatRupiah(it.unit_price)}`
                        : ""}
                    </div>
                  )}
                </div>
              ))}
              <div className="flex items-baseline justify-between border-b-2 border-ink bg-surface-2 px-1 py-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
                  Subtotal {s.subtotal_label || s.title}
                </span>
                <span className="text-[14px] font-extrabold tabnum text-ink">
                  {formatRupiah(subtotalOf(s))}
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {/* Grand total */}
      <div className="mt-5 flex items-center justify-between bg-ink px-4 py-3.5">
        <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-on-ink">
          Total Biaya Operasional
        </span>
        <span className="text-[20px] font-extrabold tabnum text-on-ink">
          {formatRupiah(grandTotal)}
        </span>
      </div>
    </div>
  );
}
