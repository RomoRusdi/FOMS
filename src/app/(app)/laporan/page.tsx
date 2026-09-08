import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/kwitansi/pagination";
import { OpExcelButtons } from "@/components/laporan/op-excel-buttons";
import { OpFilters } from "@/components/laporan/op-filters";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getOpReports } from "@/lib/data/op-reports";
import {
  formatDateShort,
  formatNumber,
  formatRupiah,
  formatRupiahCompact,
} from "@/lib/format";
import type { OpReportStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata = { title: "Laporan Biaya Operasional · FOMS" };

const COLS =
  "grid grid-cols-[44px_minmax(0,1.15fr)_minmax(0,1fr)_170px_92px_216px] items-center gap-3";

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function LaporanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = first(sp.q);
  const status = first(sp.status) as OpReportStatus | undefined;
  const monthStr = first(sp.month);
  const yearStr = first(sp.year);
  const pageStr = first(sp.page);

  const filterYear = yearStr ? Number(yearStr) : new Date().getFullYear();
  const page = pageStr ? Math.max(1, Number(pageStr)) : 1;

  const { rows, total, pageSize } = await getOpReports({
    q,
    status,
    month: monthStr ? Number(monthStr) : undefined,
    year: monthStr ? filterYear : undefined,
    page,
    pageSize: 10,
  });

  const sumTotal = rows.reduce((n, r) => n + r.grand_total, 0);
  const draftCount = rows.filter((r) => r.status === "Draft").length;

  const params: Record<string, string> = {};
  if (q) params.q = q;
  if (status) params.status = status;
  if (monthStr) {
    params.month = monthStr;
    params.year = String(filterYear);
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Laporan Biaya"
        subtitle={`${formatNumber(total)} laporan · ${formatRupiahCompact(sumTotal)} di halaman ini${
          draftCount ? ` · ${draftCount} masih draft` : ""
        }`}
        actions={
          <Link href="/laporan/baru" className="btn btn-primary">
            <Plus className="size-4" strokeWidth={2.4} />
            Laporan baru
          </Link>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8">
        <OpFilters year={filterYear} />

        {rows.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div className="text-[15px] font-bold text-ink">
              Belum ada laporan biaya operasional.
            </div>
            <p className="max-w-sm text-[13.5px] leading-relaxed text-meta">
              Susun laporan per periode dengan seksi &amp; item, lalu export ke
              Excel dalam sekali klik.
            </p>
            <Link href="/laporan/baru" className="btn btn-accent mt-1">
              <Plus className="size-4" strokeWidth={2.4} />
              Buat laporan pertama
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="card hidden overflow-hidden md:block">
              <div
                className={`${COLS} eyebrow border-b border-line bg-shell px-[22px] py-3 text-[11.5px]`}
              >
                <div>No</div>
                <div>Periode</div>
                <div>Perusahaan</div>
                <div className="text-right">Total biaya</div>
                <div className="text-right">Status</div>
                <div className="text-right">Aksi</div>
              </div>
              {rows.map((r, i) => (
                <div
                  key={r.id}
                  className={cn(
                    `${COLS} border-b border-hairline px-[22px] py-4 last:border-b-0`,
                    r.status === "Draft" ? "bg-brand-tint" : "hover:bg-shell/70",
                  )}
                >
                  <div className="text-[13px] font-bold tabnum text-faint">
                    {(page - 1) * pageSize + i + 1}
                  </div>
                  <Link href={`/laporan/${r.id}`} className="group min-w-0">
                    <div className="truncate text-[14.5px] font-bold text-ink group-hover:text-brand-strong">
                      {r.period_label || "—"}
                    </div>
                    <div
                      className={cn(
                        "mt-0.5 truncate text-[12.5px]",
                        r.status === "Draft"
                          ? "font-semibold text-brand-strong"
                          : "text-meta",
                      )}
                    >
                      {r.section_count} seksi · {r.item_count} item ·{" "}
                      {r.status === "Draft"
                        ? "belum difinalkan"
                        : `dibuat ${formatDateShort(r.created_at)}`}
                    </div>
                  </Link>
                  <Link
                    href={`/laporan/${r.id}`}
                    className="min-w-0 truncate text-[14.5px] text-ink"
                  >
                    {r.company_name || "—"}
                  </Link>
                  <div className="text-right text-[15px] font-bold tabnum text-ink">
                    {formatRupiah(r.grand_total)}
                  </div>
                  <div className="flex justify-end">
                    <RdStatusBadge status={r.status} />
                  </div>
                  <div className="flex justify-end gap-2">
                    {r.status === "Draft" ? (
                      <Link
                        href={`/laporan/${r.id}/edit`}
                        className="btn btn-sm btn-primary"
                      >
                        Lanjutkan
                      </Link>
                    ) : (
                      <OpExcelButtons reportId={r.id} />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile cards */}
            <div className="flex flex-col gap-3 md:hidden">
              {rows.map((r) => (
                <div
                  key={r.id}
                  className={cn(
                    "card flex flex-col gap-2 p-4",
                    r.status === "Draft" && "border-brand-border bg-brand-tint",
                  )}
                >
                  <Link href={`/laporan/${r.id}`} className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                        {r.period_label || "—"}
                      </span>
                      <RdStatusBadge status={r.status} className="ml-auto" />
                    </div>
                    <div
                      className={cn(
                        "text-[12px]",
                        r.status === "Draft"
                          ? "font-semibold text-brand-strong"
                          : "text-meta",
                      )}
                    >
                      {r.company_name || "—"} · {r.section_count} seksi ·{" "}
                      {r.item_count} item
                    </div>
                    <div className="mt-1 text-[22px] font-extrabold tabnum tracking-[-0.03em] text-ink">
                      {formatRupiah(r.grand_total)}
                    </div>
                  </Link>
                  {r.status === "Draft" ? (
                    <Link
                      href={`/laporan/${r.id}/edit`}
                      className="btn btn-primary btn-block mt-1"
                    >
                      Lanjutkan susun laporan
                    </Link>
                  ) : (
                    <OpExcelButtons reportId={r.id} className="mt-1 [&>*]:flex-1" />
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {total > pageSize && (
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            params={params}
            basePath="/laporan"
            noun="laporan"
          />
        )}
      </div>
    </div>
  );
}
