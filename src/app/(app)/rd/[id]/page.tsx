import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RdDeleteButton } from "@/components/rd/rd-delete-button";
import { RdLinesTable } from "@/components/rd/rd-lines-table";
import { RdPdfButtons } from "@/components/rd/rd-pdf-buttons";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getRdFormById } from "@/lib/data/rd-forms";
import { getSettings } from "@/lib/data/settings";
import {
  formatCommence,
  formatDateTime,
  formatNumber,
  formatVariance,
} from "@/lib/format";
import type { RdFormType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<RdFormType, string> = {
  Receiving: "Receiving",
  Delivery: "Delivery",
  Both: "Receiving + Delivery",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const form = await getRdFormById(id);
  return { title: form ? `${form.form_number} · FOMS` : "Form R/D · FOMS" };
}

function Info({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="min-w-0 px-4 py-3.5 md:px-[22px] md:py-4">
      <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
        {label}
      </div>
      <div
        className={cn(
          "mt-1.5 text-[14.5px] font-semibold leading-snug break-words md:text-[15px]",
          accent ? "font-bold tabnum text-brand-strong" : "text-ink",
        )}
      >
        {value || "—"}
      </div>
    </div>
  );
}

export default async function RdDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [form, settings] = await Promise.all([getRdFormById(id), getSettings()]);
  if (!form) notFound();

  const lines = form.lines ?? [];
  const receiving = lines.filter((l) => l.section === "receiving");
  const delivery = lines.filter((l) => l.section === "delivery");
  const showReceiving = form.form_type === "Receiving" || form.form_type === "Both";
  const showDelivery = form.form_type === "Delivery" || form.form_type === "Both";

  return (
    <div className="flex flex-col">
      <PageHeader
        back={{ href: "/rd", label: "Semua form R/D" }}
        title={form.form_number}
        badge={<RdStatusBadge status={form.status} />}
        subtitle={`${TYPE_LABEL[form.form_type]} · ${form.line_count} baris · ${formatNumber(form.total_qty)} unit`}
        actions={
          <>
            <RdPdfButtons
              form={form}
              settings={settings}
              size="md"
              className="contents"
            />
            <Link href={`/rd/${id}/edit`} className="btn btn-outline">
              <Pencil className="size-3.5" strokeWidth={2.2} />
              Ubah
            </Link>
            <RdDeleteButton id={id} number={form.form_number} size="md" />
          </>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8">
        {/* Head info */}
        <div className="card grid grid-cols-2 divide-x divide-y divide-divider overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Jenis form" value={TYPE_LABEL[form.form_type]} />
          <Info
            label="Total qty"
            value={`${formatNumber(form.total_qty)} unit/parts`}
          />
          <Info
            label="Selisih STD → realisasi"
            value={`${formatVariance(form.total_variance_hours)} jam`}
            accent={form.total_variance_hours > 0}
          />
          <Info label="Dibuat" value={formatCommence(form.created_at)} />
          {showReceiving && (
            <>
              <Info label="Receiving info from" value={form.receiving_info_from} />
              <Info
                label="Receiving date / hr"
                value={
                  form.receiving_info_at
                    ? formatDateTime(form.receiving_info_at)
                    : "—"
                }
              />
            </>
          )}
          {showDelivery && (
            <>
              <Info label="Delivery info from" value={form.delivery_info_from} />
              <Info
                label="Delivery date / hr"
                value={
                  form.delivery_info_at ? formatDateTime(form.delivery_info_at) : "—"
                }
              />
            </>
          )}
        </div>

        {form.notes && (
          <div className="card card-accent px-4 py-3.5 md:px-[22px] md:py-4">
            <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
              Catatan
            </div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-body md:text-[14.5px]">
              {form.notes}
            </p>
          </div>
        )}

        {/* Section tables */}
        {showReceiving && <RdLinesTable title="Tabel Receiving" lines={receiving} />}
        {showDelivery && <RdLinesTable title="Tabel Delivery" lines={delivery} />}
      </div>
    </div>
  );
}
