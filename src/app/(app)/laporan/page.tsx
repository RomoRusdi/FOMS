import Link from "next/link";
import { Masthead } from "@/components/layout/masthead";
import { Pagination } from "@/components/kwitansi/pagination";
import { OpExcelButtons } from "@/components/laporan/op-excel-buttons";
import { OpFilters } from "@/components/laporan/op-filters";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getOpReports } from "@/lib/data/op-reports";
import { formatDateShort, formatNumber, formatRupiah, formatRupiahCompact } from "@/lib/format";
import type { OpReportStatus } from "@/lib/types";

export const metadata = { title: "Laporan Biaya Operasional · FOMS" };

const COLS =
  "grid grid-cols-[36px_1.2fr_1fr_120px_88px_156px] items-center gap-3";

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

  const params: Record<string, string> = {};
  if (q) params.q = q;
  if (status) params.status = status;
  if (monthStr) {
    params.month = monthStr;
    params.year = String(filterYear);
  }

  return (
    <div className="flex flex-col">
      <Masthead
        eyebrow={`${formatNumber(total)} LAPORAN · ${formatRupiahCompact(sumTotal)} DI HALAMAN INI`}
        title="Laporan Biaya"
        actions={
          <Link
            href="/laporan/baru"
            className="bg-ink px-[18px] py-[11px] text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-ink/90"
          >
            + LAPORAN BARU
          </Link>
        }
      />

      <OpFilters year={filterYear} />

      <div className="px-5 md:px-[34px]">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="text-[15px] font-bold text-ink">
              Belum ada laporan biaya operasional.
            </div>
            <p className="max-w-xs text-[13px] leading-relaxed text-meta">
              Susun laporan per periode dengan seksi & item, lalu export ke Excel
              dalam sekali klik.
            </p>
            <Link
              href="/laporan/baru"
              className="bg-brand px-5 py-3 text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-brand-strong"
            >
              + BUAT LAPORAN PERTAMA
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <div
                className={`${COLS} eyebrow border-b border-t-2 border-ink py-2.5 text-[10.5px] tracking-[0.16em]`}
              >
                <div>NO</div>
                <div>PERIODE</div>
                <div>PERUSAHAAN</div>
                <div className="text-right">TOTAL</div>
                <div className="text-right">STATUS</div>
                <div className="text-right">AKSI</div>
              </div>
              {rows.map((r, i) => (
                <div key={r.id} className={`${COLS} border-b border-rule py-[15px]`}>
                  <div className="text-[12px] font-bold tabnum text-faint">
                    {(page - 1) * pageSize + i + 1}
                  </div>
                  <Link href={`/laporan/${r.id}`} className="min-w-0 group">
                    <div className="truncate text-[14px] font-extrabold text-ink group-hover:text-brand">
                      {r.period_label || "—"}
                    </div>
                    <div className="mt-0.5 text-[11px] text-meta">
                      {r.section_count} seksi · {r.item_count} item ·{" "}
                      {formatDateShort(r.created_at)}
                    </div>
                  </Link>
                  <Link href={`/laporan/${r.id}`} className="min-w-0 truncate text-[14px] text-ink">
                    {r.company_name || "—"}
                  </Link>
                  <div className="text-right text-[15px] font-extrabold tabnum text-ink">
                    {formatRupiah(r.grand_total)}
                  </div>
                  <div className="text-right">
                    <RdStatusBadge status={r.status} />
                  </div>
                  <OpExcelButtons reportId={r.id} className="justify-end" />
                </div>
              ))}
            </div>

            {/* Mobile cards */}
            <div className="md:hidden">
              {rows.map((r) => (
                <div key={r.id} className="border-b border-rule py-4">
                  <Link href={`/laporan/${r.id}`} className="block">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13px] font-extrabold text-ink">
                        {r.period_label || "—"}
                      </span>
                      <RdStatusBadge status={r.status} />
                    </div>
                    <div className="mt-1 text-[16px] font-bold leading-tight tracking-[-0.015em] text-ink">
                      {r.company_name || "—"}
                    </div>
                    <div className="mt-1 text-[11.5px] text-meta">
                      {r.section_count} seksi · {r.item_count} item ·{" "}
                      {formatDateShort(r.created_at)}
                    </div>
                    <div className="mt-2 text-[22px] font-extrabold tabnum tracking-[-0.03em] text-ink">
                      {formatRupiah(r.grand_total)}
                    </div>
                  </Link>
                  <div className="mt-3 flex items-center gap-4">
                    <Link
                      href={`/laporan/${r.id}`}
                      className="text-[11px] font-bold tracking-[0.1em] text-ink"
                    >
                      DETAIL
                    </Link>
                    <OpExcelButtons reportId={r.id} />
                  </div>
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
          />
        )}
      </div>
    </div>
  );
}
