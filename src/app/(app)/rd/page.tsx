import Link from "next/link";
import { Masthead } from "@/components/layout/masthead";
import { Pagination } from "@/components/kwitansi/pagination";
import { RdFilters } from "@/components/rd/rd-filters";
import { RdPdfButtons } from "@/components/rd/rd-pdf-buttons";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getRdForms } from "@/lib/data/rd-forms";
import { getSettings } from "@/lib/data/settings";
import { formatCommence, formatNumber, formatVariance } from "@/lib/format";
import type { RdFormType, RdStatus } from "@/lib/types";

export const metadata = { title: "Receiving / Delivery · FOMS" };

const TYPE_LABEL: Record<RdFormType, string> = {
  Receiving: "Receiving",
  Delivery: "Delivery",
  Both: "Keduanya",
};

const COLS =
  "grid grid-cols-[36px_1fr_1.3fr_74px_84px_78px_156px] items-center gap-3";

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function varTone(v: number) {
  return v > 0 ? "text-brand" : "text-meta";
}

export default async function RdListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = first(sp.q);
  const formType = first(sp.formType) as RdFormType | undefined;
  const status = first(sp.status) as RdStatus | undefined;
  const monthStr = first(sp.month);
  const yearStr = first(sp.year);
  const pageStr = first(sp.page);

  const filterYear = yearStr ? Number(yearStr) : new Date().getFullYear();
  const page = pageStr ? Math.max(1, Number(pageStr)) : 1;

  const [{ rows, total, pageSize }, settings] = await Promise.all([
    getRdForms({
      q,
      formType,
      status,
      month: monthStr ? Number(monthStr) : undefined,
      year: monthStr ? filterYear : undefined,
      page,
      pageSize: 10,
    }),
    getSettings(),
  ]);

  const params: Record<string, string> = {};
  if (q) params.q = q;
  if (formType) params.formType = formType;
  if (status) params.status = status;
  if (monthStr) {
    params.month = monthStr;
    params.year = String(filterYear);
  }

  const primaryDate = (r: (typeof rows)[number]) =>
    r.receiving_info_at || r.delivery_info_at || r.created_at;

  return (
    <div className="flex flex-col">
      <Masthead
        eyebrow={`${formatNumber(total)} FORM · RECEIVING / DELIVERY`}
        title="Receiving / Delivery"
        actions={
          <Link
            href="/rd/baru"
            className="bg-ink px-[18px] py-[11px] text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-ink/90"
          >
            + FORM BARU
          </Link>
        }
      />

      <RdFilters year={filterYear} />

      <div className="px-5 md:px-[34px]">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="text-[15px] font-bold text-ink">
              Belum ada form R/D di sini.
            </div>
            <p className="max-w-xs text-[13px] leading-relaxed text-meta">
              Buat form Receiving / Delivery pertama — isi dari HP di lapangan,
              lalu bagikan PDF-nya lewat WhatsApp.
            </p>
            <Link
              href="/rd/baru"
              className="bg-brand px-5 py-3 text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-brand-strong"
            >
              + BUAT FORM PERTAMA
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
                <div>NOMOR</div>
                <div>PIHAK</div>
                <div className="text-right">QTY</div>
                <div className="text-right">SELISIH</div>
                <div className="text-right">STATUS</div>
                <div className="text-right">AKSI</div>
              </div>
              {rows.map((r, i) => (
                <div key={r.id} className={`${COLS} border-b border-rule py-[15px]`}>
                  <div className="text-[12px] font-bold tabnum text-faint">
                    {(page - 1) * pageSize + i + 1}
                  </div>
                  <Link href={`/rd/${r.id}`} className="min-w-0 group">
                    <div className="text-[14px] font-extrabold tabnum text-ink group-hover:text-brand">
                      {r.form_number}
                    </div>
                    <div className="mt-0.5 text-[11px] text-meta">
                      {TYPE_LABEL[r.form_type]} · {formatCommence(primaryDate(r))}
                    </div>
                  </Link>
                  <Link href={`/rd/${r.id}`} className="min-w-0">
                    <div className="truncate text-[14.5px] text-ink">
                      {r.primary_cargo_owner ||
                        r.receiving_info_from ||
                        r.delivery_info_from ||
                        "—"}
                    </div>
                    <div className="mt-0.5 text-[11px] text-meta">
                      {r.line_count} baris
                    </div>
                  </Link>
                  <div className="text-right text-[15px] font-extrabold tabnum text-ink">
                    {formatNumber(r.total_qty)}
                  </div>
                  <div
                    className={`text-right text-[14px] font-bold tabnum ${varTone(r.total_variance_hours)}`}
                  >
                    {formatVariance(r.total_variance_hours)}
                  </div>
                  <div className="text-right">
                    <RdStatusBadge status={r.status} />
                  </div>
                  <RdPdfButtons
                    formId={r.id}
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
                  <Link href={`/rd/${r.id}`} className="block">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13px] font-extrabold tabnum tracking-[0.02em] text-ink">
                        {r.form_number}
                      </span>
                      <RdStatusBadge status={r.status} />
                    </div>
                    <div className="mt-1.5 text-[17px] font-bold leading-tight tracking-[-0.015em] text-ink">
                      {r.primary_cargo_owner ||
                        r.receiving_info_from ||
                        r.delivery_info_from ||
                        "—"}
                    </div>
                    <div className="mt-1 text-[11.5px] text-meta">
                      {TYPE_LABEL[r.form_type]} · {r.line_count} baris ·{" "}
                      {formatCommence(primaryDate(r))}
                    </div>
                    <div className="mt-2.5 flex items-baseline justify-between gap-2">
                      <span className="text-[20px] font-extrabold tabnum tracking-[-0.03em] text-ink">
                        {formatNumber(r.total_qty)}{" "}
                        <span className="text-[11px] font-bold text-meta">
                          unit/parts
                        </span>
                      </span>
                      <span
                        className={`text-[12px] font-bold tracking-[0.06em] ${varTone(r.total_variance_hours)}`}
                      >
                        SELISIH {formatVariance(r.total_variance_hours)} JAM
                      </span>
                    </div>
                  </Link>
                  <div className="mt-3 flex items-center gap-4">
                    <Link
                      href={`/rd/${r.id}`}
                      className="text-[11px] font-bold tracking-[0.1em] text-ink"
                    >
                      DETAIL
                    </Link>
                    <RdPdfButtons formId={r.id} settings={settings} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <RdPagination page={page} pageSize={pageSize} total={total} params={params} />
      </div>
    </div>
  );
}

/** Pagination targeting /rd (the shared Pagination hardcodes /kwitansi). */
function RdPagination(props: {
  page: number;
  pageSize: number;
  total: number;
  params: Record<string, string>;
}) {
  if (props.total <= props.pageSize) return null;
  return <Pagination {...props} basePath="/rd" />;
}
