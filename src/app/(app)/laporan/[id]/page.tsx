import Link from "next/link";
import { notFound } from "next/navigation";
import { Masthead } from "@/components/layout/masthead";
import { OpDeleteButton } from "@/components/laporan/op-delete-button";
import { OpExcelButtons } from "@/components/laporan/op-excel-buttons";
import { OpReportTable } from "@/components/laporan/op-report-table";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getOpReportById } from "@/lib/data/op-reports";
import { formatDateShort, formatNumber } from "@/lib/format";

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

  return (
    <div className="flex flex-col">
      <Masthead
        eyebrow={`${(report.company_name || "—").toUpperCase()} · ${report.section_count} SEKSI · ${formatNumber(report.item_count)} ITEM`}
        title={report.period_label || "Laporan Biaya"}
        actions={
          <>
            <OpExcelButtons report={report} />
            <Link
              href={`/laporan/${id}/edit`}
              className="text-[12px] font-bold tracking-[0.1em] text-meta hover:text-ink"
            >
              UBAH
            </Link>
            <OpDeleteButton id={id} label={label} />
          </>
        }
      />

      <div className="flex flex-col gap-6 px-5 py-6 md:px-[34px]">
        {/* Mobile action row */}
        <div className="flex items-center gap-4 md:hidden">
          <OpExcelButtons report={report} />
          <Link
            href={`/laporan/${id}/edit`}
            className="text-[12px] font-bold tracking-[0.1em] text-ink"
          >
            UBAH
          </Link>
          <OpDeleteButton id={id} label={label} />
          <span className="ml-auto">
            <RdStatusBadge status={report.status} />
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-y border-rule py-3 text-[12px]">
          <span className="text-meta">
            Perusahaan: <span className="font-semibold text-ink">{report.company_name || "—"}</span>
          </span>
          <span className="text-meta">
            Dibuat: <span className="font-semibold text-ink">{formatDateShort(report.created_at)}</span>
          </span>
          <span className="ml-auto hidden md:inline">
            <RdStatusBadge status={report.status} />
          </span>
        </div>

        {report.notes && (
          <div>
            <div className="eyebrow text-[9.5px] tracking-[0.14em]">CATATAN</div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-body">
              {report.notes}
            </p>
          </div>
        )}

        <OpReportTable report={report} />
      </div>
    </div>
  );
}
