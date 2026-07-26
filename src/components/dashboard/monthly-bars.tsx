import type { MonthlyPoint } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

export function MonthlyBars({ data }: { data: MonthlyPoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));

  return (
    <div>
      <div className="flex h-[150px] items-end gap-1.5 border-b-2 border-ink md:gap-2">
        {data.map((d) => {
          const pct = Math.round((d.total / max) * 100);
          return (
            <div
              key={d.month}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              title={`${d.month}: ${formatRupiah(d.total)}`}
            >
              <div className="text-[10px] font-extrabold tabnum text-ink md:text-[11px]">
                {Math.round(d.total / 1_000_000)}
              </div>
              <div className="w-full bg-brand" style={{ height: `${pct}%` }} />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5 md:gap-2">
        {data.map((d) => (
          <div
            key={d.month}
            className="flex-1 text-center text-[10px] font-bold tracking-[0.04em] text-meta md:text-[10.5px]"
          >
            {d.month}
          </div>
        ))}
      </div>
    </div>
  );
}
