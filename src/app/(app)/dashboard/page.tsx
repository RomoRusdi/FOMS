import Link from "next/link";
import { Masthead } from "@/components/layout/masthead";
import { MonthlyBars } from "@/components/dashboard/monthly-bars";
import { RankedBars } from "@/components/dashboard/ranked-bars";
import { RecentReceipts } from "@/components/dashboard/recent-receipts";
import { StatStrip } from "@/components/dashboard/stat-strip";
import { getDashboardData } from "@/lib/data/dashboard";
import { yearOf } from "@/lib/format";

export const metadata = { title: "Dashboard · FOMS" };

export default async function DashboardPage() {
  const data = await getDashboardData();
  const year = yearOf(data.updatedAt);

  return (
    <div className="flex flex-col">
      <Masthead
        eyebrow="PT KECAP · FINANCIAL OPERATION"
        title="Ringkasan Operasional"
        actions={
          <Link
            href="/kwitansi/baru"
            className="bg-ink px-[18px] py-[11px] text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-ink/90"
          >
            + KWITANSI BARU
          </Link>
        }
      />

      <StatStrip stats={data.stats} />

      <section className="border-b border-rule px-5 py-6 md:px-[34px]">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink md:text-[19px]">
            Pengeluaran per Bulan
          </h2>
          <div className="eyebrow text-[10px] tracking-[0.14em] md:text-[11px]">
            DALAM JUTA RUPIAH · {year}
          </div>
        </div>
        <MonthlyBars data={data.monthly} />
      </section>

      <div className="flex flex-col md:flex-row">
        <section className="border-b border-rule px-5 py-6 md:flex-1 md:border-b-0 md:border-r md:px-[34px]">
          <h2 className="mb-4 text-[17px] font-extrabold tracking-[-0.02em] text-ink">
            Per Perusahaan
          </h2>
          <RankedBars data={data.perCompany} />
        </section>
        <section className="px-5 py-6 md:flex-[1.25] md:px-[34px]">
          <RecentReceipts receipts={data.recentReceipts} />
        </section>
      </div>
    </div>
  );
}
