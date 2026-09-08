import { formatRupiahCompact } from "@/lib/format";
import type { NamedTotal } from "@/lib/types";

export function RankedBars({ data }: { data: NamedTotal[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));

  return (
    <div className="flex flex-col gap-4">
      {data.map((d) => {
        const pct = Math.round((d.total / max) * 100);
        return (
          <div key={d.name} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate text-[13.5px] text-body">{d.name}</span>
              <span className="flex-none text-[14px] font-bold tabnum text-ink">
                {formatRupiahCompact(d.total)}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-divider">
              <div
                className="h-full rounded-full bg-ink"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
      {data.length === 0 && (
        <div className="py-6 text-center text-[13px] text-meta">
          Belum ada data pengeluaran.
        </div>
      )}
    </div>
  );
}
