import { formatRupiahCompact } from "@/lib/format";
import type { NamedTotal } from "@/lib/types";

export function RankedBars({ data }: { data: NamedTotal[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));

  return (
    <div className="flex flex-col gap-3.5">
      {data.map((d) => {
        const pct = Math.round((d.total / max) * 100);
        return (
          <div key={d.name} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate text-[13.5px] font-medium text-ink">
                {d.name}
              </span>
              <span className="flex-none text-[14px] font-extrabold tabnum text-ink">
                {formatRupiahCompact(d.total)}
              </span>
            </div>
            <div className="h-1 bg-rule">
              <div className="h-full bg-ink" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
