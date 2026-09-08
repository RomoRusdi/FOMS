import { formatNumber, formatRupiahCompact } from "@/lib/format";
import type { DashboardData } from "@/lib/types";
import { cn } from "@/lib/utils";

function Cell({
  label,
  value,
  note,
  accent,
  className,
}: {
  label: string;
  value: string;
  note: string;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5 px-5 py-4 md:px-[22px]", className)}>
      <div className="eyebrow text-[11.5px] tracking-[0.07em] md:text-[12.5px]">
        {label}
      </div>
      <div className="text-[22px] font-bold leading-none tracking-[-0.025em] tabnum text-ink md:text-[27px]">
        {value}
      </div>
      <div
        className={cn(
          "text-[12.5px] md:text-[13px]",
          accent ? "font-semibold text-brand-strong" : "text-meta",
        )}
      >
        {note}
      </div>
    </div>
  );
}

/** Four-up numbers strip in one card, split by hairlines (Terpandu 4c). */
export function StatStrip({
  stats,
  year,
}: {
  stats: DashboardData["stats"];
  year: number;
}) {
  const share =
    stats.totalExpense > 0
      ? Math.round((stats.expenseThisMonth / stats.totalExpense) * 100)
      : 0;

  return (
    <div className="card grid grid-cols-2 divide-x divide-y divide-divider md:grid-cols-4 md:divide-y-0">
      <Cell
        label={`Pengeluaran ${year}`}
        value={formatRupiahCompact(stats.totalExpense)}
        note="Sepanjang tahun berjalan"
        className="border-l-0"
      />
      <Cell
        label="Bulan ini"
        value={formatRupiahCompact(stats.expenseThisMonth)}
        note={`${share}% dari tahun berjalan`}
        accent
      />
      <Cell
        label="Kwitansi"
        value={formatNumber(stats.totalReceipts)}
        note="Tercatat di sistem"
        className="border-l-0 md:border-l"
      />
      <Cell
        label="Master data"
        value={formatNumber(stats.totalCompanies)}
        note={`Perusahaan · ${formatNumber(stats.totalVessels)} kapal`}
      />
    </div>
  );
}
