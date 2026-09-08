import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { OpDeleteButton } from "@/components/laporan/op-delete-button";
import { OpExcelButtons } from "@/components/laporan/op-excel-buttons";
import { OpReportTable } from "@/components/laporan/op-report-table";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getOpReportById } from "@/lib/data/op-reports";
import { formatDateShort, formatNumber, formatRupiah } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getOpReportById(id);
  return {
    title: report
      ? `${report.period_label || "Laporan"} · FOMS`
      : "Laporan · FOMS",
  };
}

export default async function OpDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getOpReportById(id);
  if (!report) notFound();

  const label = `${report.company_name} — ${report.period_label}`;
  const sections = [...(report.sections ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const isDraft = report.status === "Draft";

  return (
    <div className="flex flex-col">
      <PageHeader
        back={{ href: "/laporan", label: "Semua laporan" }}
        title={report.period_label || "Laporan Biaya"}
        badge={<RdStatusBadge status={report.status} />}
        subtitle={`${report.company_name || "—"} · ${report.section_count} seksi · ${formatNumber(report.item_count)} item`}
        actions={
          <>
            <OpExcelButtons report={report} size="md" className="contents" />
            <Link href={`/laporan/${id}/edit`} className="btn btn-outline">
              <Pencil className="size-3.5" strokeWidth={2.2} />
              Ubah
            </Link>
            <OpDeleteButton id={id} label={label} size="md" />
          </>
        }
      />

      <div className="grid gap-4 p-5 md:gap-[18px] md:p-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <OpReportTable report={report} />

        <div className="flex flex-col gap-4 md:gap-[18px]">
          {report.notes && (
            <div className="card card-accent px-4 py-3.5 md:px-5 md:py-4">
              <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
                Catatan
              </div>
              <p className="mt-1.5 text-[14px] leading-relaxed text-body">
                {report.notes}
              </p>
            </div>
          )}

          <div className="card overflow-hidden">
            <div className="border-b border-divider px-5 py-3.5 text-[15px] font-bold text-ink">
              Ringkasan per seksi
            </div>
            {sections.length === 0 ? (
              <div className="px-5 py-6 text-center text-[13px] text-meta">
                Belum ada seksi.
              </div>
            ) : (
              sections.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-3 last:border-b-0"
                >
                  <span className="min-w-0 truncate text-[13.5px] text-body">
                    {s.subtotal_label || s.title || "Seksi"}
                  </span>
                  <span className="flex-none text-[13.5px] font-bold tabnum text-ink">
                    {formatRupiah(s.items.reduce((n, i) => n + i.amount, 0))}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="card flex flex-col gap-3 p-5">
            <div className="text-[15px] font-bold text-ink">Langkah lanjut</div>
            <p className="text-[13.5px] leading-relaxed text-meta">
              {isDraft
                ? `Laporan ini masih draft — dibuat ${formatDateShort(report.created_at)}. Lengkapi seksi & item, lalu finalkan sebelum dikirim.`
                : `Laporan sudah final. Export ke Excel untuk dikirim ke ${report.company_name || "klien"}, atau ubah bila ada koreksi.`}
            </p>
            <div className="flex flex-col gap-2">
              <OpExcelButtons
                report={report}
                size="md"
                className="flex-col [&>*]:w-full"
              />
              <Link
                href={`/laporan/${id}/edit`}
                className="btn btn-outline btn-block"
              >
                {isDraft ? "Lanjutkan susun laporan" : "Ubah laporan"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
