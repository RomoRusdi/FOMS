import { formatNumber, formatRupiahCompact } from "@/lib/format";
import type { DashboardData } from "@/lib/types";

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-paper px-5 py-5 md:px-[30px] md:py-6">
      <div className="eyebrow text-[10.5px] tracking-[0.18em]">{label}</div>
      <div className="mt-2 text-[30px] font-extrabold leading-none tracking-[-0.04em] tabnum text-ink md:text-[52px]">
        {value}
      </div>
    </div>
  );
}

export function StatStrip({ stats }: { stats: DashboardData["stats"] }) {
  // gap-px over bg-rule draws 1px rules between cells in the 2-col / 4-col grid.
  return (
    <div className="grid grid-cols-2 gap-px border-b border-rule bg-rule md:grid-cols-4">
      <Cell label="PENGELUARAN" value={formatRupiahCompact(stats.totalExpense)} />
      <Cell label="KWITANSI" value={formatNumber(stats.totalReceipts)} />
      <Cell label="PERUSAHAAN" value={formatNumber(stats.totalCompanies)} />
      <Cell label="KAPAL" value={formatNumber(stats.totalVessels)} />
    </div>
  );
}
