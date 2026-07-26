import Link from "next/link";
import { Masthead } from "@/components/layout/masthead";
import { Pagination } from "@/components/kwitansi/pagination";
import { ReceiptFilters } from "@/components/kwitansi/receipt-filters";
import { RowActions } from "@/components/kwitansi/row-actions";
import { StatusBadge } from "@/components/status-badge";
import { getReceipts } from "@/lib/data/receipts";
import { getCompanies } from "@/lib/data/master";
import { getSettings } from "@/lib/data/settings";
import {
  formatDateShort,
  formatNumber,
  formatRupiah,
  formatRupiahCompact,
} from "@/lib/format";
import type { ReceiptStatus } from "@/lib/types";

export const metadata = { title: "Kwitansi · FOMS" };

const COLS =
  "grid grid-cols-[44px_110px_1.5fr_1.05fr_116px_96px_128px] items-center gap-3";

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function KwitansiPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = first(sp.q);
  const companyId = first(sp.companyId);
  const status = first(sp.status) as ReceiptStatus | undefined;
  const monthStr = first(sp.month);
  const yearStr = first(sp.year);
  const pageStr = first(sp.page);

  const filterYear = yearStr ? Number(yearStr) : new Date().getFullYear();
  const page = pageStr ? Math.max(1, Number(pageStr)) : 1;

  const [{ rows, total, sumAmount, pageSize }, companies, settings] =
    await Promise.all([
      getReceipts({
        q,
        companyId,
        status,
        month: monthStr ? Number(monthStr) : undefined,
        year: monthStr ? filterYear : undefined,
        page,
        pageSize: 10,
      }),
      getCompanies(),
      getSettings(),
    ]);

  const params: Record<string, string> = {};
  if (q) params.q = q;
  if (companyId) params.companyId = companyId;
  if (status) params.status = status;
  if (monthStr) {
    params.month = monthStr;
    params.year = String(filterYear);
  }

  return (
    <div className="flex flex-col">
      <Masthead
        eyebrow={`${formatNumber(total)} KWITANSI · ${formatRupiahCompact(sumAmount)} TOTAL`}
        title="Kwitansi"
        actions={
          <Link
            href="/kwitansi/baru"
            className="bg-ink px-[18px] py-[11px] text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-ink/90"
          >
            + KWITANSI BARU
          </Link>
        }
      />

      <ReceiptFilters companies={companies} year={filterYear} />

      <div className="px-5 md:px-[34px]">
        {rows.length === 0 ? (
          <div className="py-16 text-center text-[13px] text-meta">
            Tidak ada kwitansi yang cocok dengan filter.
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block">
              <div
                className={`${COLS} eyebrow border-b border-t-2 border-ink py-2.5 text-[10.5px] tracking-[0.16em]`}
              >
                <div>NO</div>
                <div>NOMOR</div>
                <div>PERUSAHAAN</div>
                <div className="text-right">NOMINAL</div>
                <div className="text-right">TANGGAL</div>
                <div className="text-right">STATUS</div>
                <div className="text-right">AKSI</div>
              </div>
              {rows.map((r, i) => (
                <div key={r.id} className={`${COLS} border-b border-rule py-[15px]`}>
                  <div className="text-[12px] font-bold tabnum text-faint">
                    {(page - 1) * pageSize + i + 1}
                  </div>
                  <div className="text-[14px] font-extrabold tabnum text-ink">
                    {r.receipt_number}
                  </div>
                  <div className="truncate text-[14.5px] text-ink">
                    {r.company_name}
                  </div>
                  <div className="text-right text-[15px] font-extrabold tabnum text-ink">
                    {formatRupiah(r.payment_amount)}
                  </div>
                  <div className="text-right text-[13px] tabnum text-meta">
                    {formatDateShort(r.payment_date)}
                  </div>
                  <div className="text-right">
                    <StatusBadge status={r.status} />
                  </div>
                  <RowActions
                    receipt={r}
                    settings={settings}
                    className="justify-end"
                  />
                </div>
              ))}
            </div>

            {/* Mobile cards */}
            <div className="md:hidden">
              {rows.map((r) => (
                <div key={r.id} className="border-b border-rule py-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] font-extrabold tabnum tracking-[0.02em] text-ink">
                      {r.receipt_number}
                    </span>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="mt-1.5 text-[17px] font-bold leading-tight tracking-[-0.015em] text-ink">
                    {r.company_name}
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="text-[22px] font-extrabold tabnum tracking-[-0.03em] text-ink">
                      {formatRupiah(r.payment_amount)}
                    </span>
                    <span className="text-[11px] font-bold tracking-[0.08em] text-meta">
                      {formatDateShort(r.payment_date)}
                    </span>
                  </div>
                  <RowActions receipt={r} settings={settings} className="mt-3" />
                </div>
              ))}
            </div>
          </>
        )}

        <Pagination page={page} pageSize={pageSize} total={total} params={params} />
      </div>
    </div>
  );
}
