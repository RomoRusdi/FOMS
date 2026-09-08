import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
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
  "grid grid-cols-[44px_118px_minmax(0,1.3fr)_150px_112px_96px_216px] items-center gap-3";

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
      <PageHeader
        title="Kwitansi"
        subtitle={`${formatNumber(total)} kwitansi · ${formatRupiahCompact(sumAmount)} di hasil ini`}
        actions={
          <Link href="/kwitansi/baru" className="btn btn-primary">
            <Plus className="size-4" strokeWidth={2.4} />
            Kwitansi baru
          </Link>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8">
        <ReceiptFilters companies={companies} year={filterYear} />

        {rows.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div className="text-[15px] font-bold text-ink">
              Tidak ada kwitansi yang cocok dengan filter.
            </div>
            <p className="max-w-sm text-[13.5px] leading-relaxed text-meta">
              Ubah kata kunci atau reset filter untuk melihat seluruh kwitansi.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="card hidden overflow-hidden md:block">
              <div
                className={`${COLS} eyebrow border-b border-line bg-shell px-[22px] py-3 text-[11.5px]`}
              >
                <div>No</div>
                <div>Nomor</div>
                <div>Perusahaan</div>
                <div className="text-right">Nominal</div>
                <div className="text-right">Tanggal</div>
                <div className="text-right">Status</div>
                <div className="text-right">Aksi</div>
              </div>
              {rows.map((r, i) => (
                <div
                  key={r.id}
                  className={`${COLS} border-b border-hairline px-[22px] py-4 last:border-b-0 hover:bg-shell/70`}
                >
                  <div className="text-[13px] font-bold tabnum text-faint">
                    {(page - 1) * pageSize + i + 1}
                  </div>
                  <div className="text-[14.5px] font-bold tabnum text-ink">
                    {r.receipt_number}
                  </div>
                  <div className="truncate text-[14.5px] text-ink">
                    {r.company_name}
                  </div>
                  <div className="text-right text-[15px] font-bold tabnum text-ink">
                    {formatRupiah(r.payment_amount)}
                  </div>
                  <div className="text-right text-[13px] tabnum text-meta">
                    {formatDateShort(r.payment_date)}
                  </div>
                  <div className="flex justify-end">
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
            <div className="flex flex-col gap-3 md:hidden">
              {rows.map((r) => (
                <div key={r.id} className="card flex flex-col gap-2 p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[13px] font-bold tabnum text-meta">
                      {r.receipt_number}
                    </span>
                    <StatusBadge status={r.status} className="ml-auto" />
                  </div>
                  <div className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink">
                    {r.company_name}
                  </div>
                  <div className="text-[12px] text-meta">
                    {formatDateShort(r.payment_date)}
                  </div>
                  <div className="text-[22px] font-extrabold tabnum tracking-[-0.03em] text-ink">
                    {formatRupiah(r.payment_amount)}
                  </div>
                  <RowActions receipt={r} settings={settings} className="mt-1" />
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
            noun="kwitansi"
          />
        )}
      </div>
    </div>
  );
}
