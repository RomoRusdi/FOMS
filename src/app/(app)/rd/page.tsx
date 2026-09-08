import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/kwitansi/pagination";
import { RdFilters } from "@/components/rd/rd-filters";
import { RdPdfButtons } from "@/components/rd/rd-pdf-buttons";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getRdForms } from "@/lib/data/rd-forms";
import { getSettings } from "@/lib/data/settings";
import { formatCommence, formatNumber, formatVariance } from "@/lib/format";
import type { RdFormType, RdStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata = { title: "Receiving / Delivery · FOMS" };

const TYPE_LABEL: Record<RdFormType, string> = {
  Receiving: "Receiving",
  Delivery: "Delivery",
  Both: "Keduanya",
};

const COLS =
  "grid grid-cols-[44px_minmax(0,1.05fr)_minmax(0,1.35fr)_100px_112px_92px_216px] items-center gap-3";

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function varTone(v: number) {
  return v > 0 ? "text-brand-strong" : "text-meta";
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

  const totalQty = rows.reduce((n, r) => n + r.total_qty, 0);
  const primaryDate = (r: (typeof rows)[number]) =>
    r.receiving_info_at || r.delivery_info_at || r.created_at;
  const owner = (r: (typeof rows)[number]) =>
    r.primary_cargo_owner || r.receiving_info_from || r.delivery_info_from || "—";

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Receiving / Delivery"
        subtitle={`${formatNumber(total)} form tercatat · ${formatNumber(totalQty)} unit di halaman ini`}
        actions={
          <Link href="/rd/baru" className="btn btn-primary">
            <Plus className="size-4" strokeWidth={2.4} />
            Form baru
          </Link>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8">
        <RdFilters year={filterYear} />

        {rows.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div className="text-[15px] font-bold text-ink">
              Belum ada form R/D di sini.
            </div>
            <p className="max-w-sm text-[13.5px] leading-relaxed text-meta">
              Buat form Receiving / Delivery pertama — isi dari HP di lapangan,
              lalu bagikan PDF-nya lewat WhatsApp.
            </p>
            <Link href="/rd/baru" className="btn btn-accent mt-1">
              <Plus className="size-4" strokeWidth={2.4} />
              Buat form pertama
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
                <div>Nomor form</div>
                <div>Pihak / cargo owner</div>
                <div className="text-right">Qty</div>
                <div className="text-right">Selisih jam</div>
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
                  <Link href={`/rd/${r.id}`} className="group min-w-0">
                    <div className="truncate text-[14.5px] font-bold tabnum text-ink group-hover:text-brand-strong">
                      {r.form_number}
                    </div>
                    <div className="mt-0.5 truncate text-[12.5px] text-meta">
                      {TYPE_LABEL[r.form_type]} · {formatCommence(primaryDate(r))}
                    </div>
                  </Link>
                  <Link href={`/rd/${r.id}`} className="min-w-0">
                    <div className="truncate text-[14.5px] text-ink">{owner(r)}</div>
                    <div className="mt-0.5 text-[12.5px] text-meta">
                      {r.line_count} baris
                    </div>
                  </Link>
                  <div className="text-right text-[15px] font-bold tabnum text-ink">
                    {formatNumber(r.total_qty)}
                  </div>
                  <div
                    className={`text-right text-[14px] font-bold tabnum ${varTone(r.total_variance_hours)}`}
                  >
                    {formatVariance(r.total_variance_hours)}
                  </div>
                  <div className="flex justify-end">
                    <RdStatusBadge status={r.status} />
                  </div>
                  <div className="flex justify-end gap-2">
                    {r.status === "Draft" ? (
                      <Link
                        href={`/rd/${r.id}/edit`}
                        className="btn btn-sm btn-primary"
                      >
                        Lanjutkan
                      </Link>
                    ) : (
                      <RdPdfButtons formId={r.id} settings={settings} />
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
                  <Link href={`/rd/${r.id}`} className="flex flex-col gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[13px] font-bold tabnum text-meta">
                        {r.form_number}
                      </span>
                      <RdStatusBadge status={r.status} className="ml-auto" />
                    </div>
                    <div className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink">
                      {owner(r)}
                    </div>
                    <div className="text-[12px] text-meta">
                      {TYPE_LABEL[r.form_type]} · {r.line_count} baris ·{" "}
                      {formatCommence(primaryDate(r))}
                    </div>
                    <div className="flex items-baseline gap-2 pt-0.5">
                      <span className="text-[22px] font-extrabold tabnum tracking-[-0.03em] text-ink">
                        {formatNumber(r.total_qty)}
                      </span>
                      <span className="text-[11.5px] font-bold text-meta">unit</span>
                      <span
                        className={`ml-auto text-[12px] font-bold tabnum ${varTone(r.total_variance_hours)}`}
                      >
                        SELISIH {formatVariance(r.total_variance_hours)} JAM
                      </span>
                    </div>
                  </Link>
                  {r.status === "Draft" ? (
                    <Link
                      href={`/rd/${r.id}/edit`}
                      className="btn btn-primary btn-block mt-1"
                    >
                      Lanjutkan isi form
                    </Link>
                  ) : (
                    <RdPdfButtons
                      formId={r.id}
                      settings={settings}
                      className="mt-1 [&>*]:flex-1"
                    />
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
            basePath="/rd"
            noun="form"
          />
        )}
      </div>
    </div>
  );
}
