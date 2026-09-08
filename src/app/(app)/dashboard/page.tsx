import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { MonthlyBars } from "@/components/dashboard/monthly-bars";
import { RankedBars } from "@/components/dashboard/ranked-bars";
import { RecentReceipts } from "@/components/dashboard/recent-receipts";
import { StatStrip } from "@/components/dashboard/stat-strip";
import { Panel } from "@/components/panel";
import { getDashboardData } from "@/lib/data/dashboard";
import { formatDateFull, yearOf } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Beranda · FOMS" };

const TASKS = [
  {
    href: "/kwitansi/baru",
    title: "Buat kwitansi",
    desc: "Nomor dan terbilang terisi otomatis. PDF siap dalam 3 langkah.",
    primary: true,
  },
  {
    href: "/rd/baru",
    title: "Isi form R/D",
    desc: "Catat receiving atau delivery di lapangan, langsung dari HP.",
  },
  {
    href: "/laporan/baru",
    title: "Susun laporan biaya",
    desc: "Per seksi dan item, subtotal otomatis, export ke Excel.",
  },
];

function TaskCard({
  href,
  title,
  desc,
  primary,
}: {
  href: string;
  title: string;
  desc: string;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "card flex flex-col gap-2 border-l-4 p-5 transition-shadow hover:shadow-[0_6px_18px_-8px_rgba(15,23,42,0.25)]",
        primary ? "border-l-brand" : "border-l-ink",
      )}
    >
      <div className="text-[16.5px] font-bold tracking-[-0.015em] text-ink md:text-[17px]">
        {title}
      </div>
      <p className="text-[13.5px] leading-relaxed text-meta">{desc}</p>
      <span
        className={cn(
          "btn mt-1.5 h-[38px] w-full",
          primary ? "btn-primary" : "btn-outline",
        )}
      >
        Mulai
      </span>
    </Link>
  );
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  const year = yearOf(data.updatedAt);
  const today = formatDateFull(new Date());

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Beranda"
        subtitle={today.charAt(0).toUpperCase() + today.slice(1)}
        actions={
          <Link href="/kwitansi/baru" className="btn btn-primary">
            <Plus className="size-4" strokeWidth={2.4} />
            Kwitansi baru
          </Link>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8">
        <section>
          <h2 className="eyebrow mb-3 text-[12px] tracking-[0.09em] md:text-[13px]">
            Mau buat apa hari ini?
          </h2>
          <div className="grid gap-4 md:grid-cols-3 md:gap-[18px]">
            {TASKS.map((t) => (
              <TaskCard key={t.href} {...t} />
            ))}
          </div>
        </section>

        <StatStrip stats={data.stats} year={year} />

        <Panel
          title="Pengeluaran per Bulan"
          meta={`Dalam juta rupiah · ${year}`}
        >
          <MonthlyBars data={data.monthly} />
        </Panel>

        <div className="grid gap-4 md:grid-cols-2 md:gap-[18px]">
          <Panel title="Per Perusahaan">
            <RankedBars data={data.perCompany} />
          </Panel>

          <Panel
            title="Kwitansi Terbaru"
            action={
              <Link
                href="/kwitansi"
                className="flex-none text-[13px] font-bold text-ink transition-colors hover:text-brand-strong"
              >
                Lihat semua →
              </Link>
            }
          >
            <RecentReceipts receipts={data.recentReceipts} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
