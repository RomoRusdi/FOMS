import { formatNumber, formatRupiah } from "@/lib/format";
import type { OpReport, OpReportItem, OpReportSection } from "@/lib/types";

function qtyUnit(it: OpReportItem): string {
  if (it.qty == null) return it.unit || "—";
  return it.unit ? `${formatNumber(it.qty)} ${it.unit}` : formatNumber(it.qty);
}

const subtotalOf = (s: OpReportSection) =>
  s.items.reduce((n, i) => n + i.amount, 0);

const COLS = "grid grid-cols-[44px_minmax(0,1fr)_110px_150px_160px] gap-3";

/** Laporan biaya: seksi → item → subtotal, closed by the grand-total bar. */
export function OpReportTable({ report }: { report: OpReport }) {
  const sections = [...(report.sections ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const grandTotal = sections.reduce((n, s) => n + subtotalOf(s), 0);

  return (
    <div className="card min-w-0 overflow-hidden">
      {/* Desktop column header */}
      <div
        className={`${COLS} eyebrow hidden border-b border-line bg-shell px-[22px] py-3 text-[11.5px] md:grid`}
      >
        <div>No</div>
        <div>Deskripsi</div>
        <div className="text-center">Qty</div>
        <div className="text-right">Harga satuan</div>
        <div className="text-right">Jumlah</div>
      </div>

      {sections.map((s) => {
        const items = [...s.items].sort((a, b) => a.sort_order - b.sort_order);
        return (
          <div key={s.id}>
            {/* Section banner */}
            <div className="border-l-4 border-brand bg-surface-2 px-4 py-3 text-[12px] font-extrabold uppercase leading-snug tracking-[0.06em] text-ink md:px-[22px] md:text-[12.5px]">
              {s.title || "Seksi"}
            </div>

            {/* Desktop rows */}
            <div className="hidden md:block">
              {items.map((it, i) => (
                <div
                  key={it.id}
                  className={`${COLS} border-b border-hairline px-[22px] py-2.5`}
                >
                  <div className="text-[12.5px] font-bold tabnum text-faint">
                    {i + 1}
                  </div>
                  <div className="text-[13.5px] leading-snug text-ink">
                    {it.description}
                  </div>
                  <div className="text-center text-[13px] tabnum text-body">
                    {it.qty != null ? qtyUnit(it) : <span className="text-faint">—</span>}
                  </div>
                  <div className="text-right text-[13px] tabnum text-body">
                    {it.unit_price != null ? (
                      formatRupiah(it.unit_price)
                    ) : (
                      <span className="text-faint">—</span>
                    )}
                  </div>
                  <div className="text-right text-[13.5px] font-bold tabnum text-ink">
                    {formatRupiah(it.amount)}
                  </div>
                </div>
              ))}
              <div
                className={`${COLS} border-b border-line bg-shell px-[22px] py-3`}
              >
                <div />
                <div className="col-span-3 text-right text-[12.5px] font-bold uppercase tracking-[0.05em] text-ink">
                  Subtotal {s.subtotal_label || s.title}
                </div>
                <div className="text-right text-[14.5px] font-extrabold tabnum text-ink">
                  {formatRupiah(subtotalOf(s))}
                </div>
              </div>
            </div>

            {/* Mobile rows */}
            <div className="md:hidden">
              {items.map((it, i) => (
                <div
                  key={it.id}
                  className="flex gap-2.5 border-b border-hairline px-4 py-2.5"
                >
                  <span className="text-[11px] font-bold tabnum text-faint">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-[13px] leading-snug text-ink">
                    {it.description}
                    {(it.qty != null || it.unit_price != null) && (
                      <span className="text-meta">
                        {" · "}
                        {qtyUnit(it)}
                        {it.unit_price != null
                          ? ` @ ${formatRupiah(it.unit_price)}`
                          : ""}
                      </span>
                    )}
                  </span>
                  <span className="text-[13px] font-bold tabnum text-ink">
                    {formatRupiah(it.amount)}
                  </span>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-3 border-b border-line bg-shell px-4 py-3">
                <span className="text-[11.5px] font-bold uppercase tracking-[0.05em] text-ink">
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
      <div className="flex items-center justify-between gap-3 bg-ink px-4 py-4 md:px-[22px]">
        <span className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-on-ink md:text-[13px]">
          Total biaya operasional
        </span>
        <span className="text-[20px] font-extrabold tabnum tracking-[-0.02em] text-on-ink md:text-[22px]">
          {formatRupiah(grandTotal)}
        </span>
      </div>
    </div>
  );
}
