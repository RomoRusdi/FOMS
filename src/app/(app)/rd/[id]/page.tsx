import Link from "next/link";
import { notFound } from "next/navigation";
import { Masthead } from "@/components/layout/masthead";
import { RdDeleteButton } from "@/components/rd/rd-delete-button";
import { RdLinesTable } from "@/components/rd/rd-lines-table";
import { RdPdfButtons } from "@/components/rd/rd-pdf-buttons";
import { RdStatusBadge } from "@/components/rd/rd-status-badge";
import { getRdFormById } from "@/lib/data/rd-forms";
import { getSettings } from "@/lib/data/settings";
import { formatCommence, formatDateTime, formatNumber, formatVariance } from "@/lib/format";
import type { RdFormType } from "@/lib/types";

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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="eyebrow text-[9.5px] tracking-[0.14em]">{label}</div>
      <div className="mt-1 truncate text-[14px] font-semibold text-ink">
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
      <Masthead
        eyebrow={`${TYPE_LABEL[form.form_type].toUpperCase()} · ${form.line_count} BARIS`}
        title={form.form_number}
        actions={
          <>
            <RdPdfButtons form={form} settings={settings} />
            <Link
              href={`/rd/${id}/edit`}
              className="text-[12px] font-bold tracking-[0.1em] text-meta hover:text-ink"
            >
              UBAH
            </Link>
            <RdDeleteButton id={id} number={form.form_number} />
          </>
        }
      />

      <div className="flex flex-col gap-8 px-5 py-6 md:px-[34px]">
        {/* Mobile action row (masthead actions are desktop-only) */}
        <div className="flex items-center gap-4 md:hidden">
          <RdPdfButtons form={form} settings={settings} />
          <Link
            href={`/rd/${id}/edit`}
            className="text-[12px] font-bold tracking-[0.1em] text-ink"
          >
            UBAH
          </Link>
          <RdDeleteButton id={id} number={form.form_number} />
          <span className="ml-auto">
            <RdStatusBadge status={form.status} />
          </span>
        </div>

        {/* Head info */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-rule py-5 sm:grid-cols-3 lg:grid-cols-4">
          <Info label="JENIS FORM" value={TYPE_LABEL[form.form_type]} />
          <div className="hidden md:block">
            <div className="eyebrow text-[9.5px] tracking-[0.14em]">STATUS</div>
            <div className="mt-1">
              <RdStatusBadge status={form.status} />
            </div>
          </div>
          {showReceiving && (
            <>
              <Info label="RECEIVING INFO FROM" value={form.receiving_info_from} />
              <Info
                label="RECEIVING DATE / HR"
                value={form.receiving_info_at ? formatDateTime(form.receiving_info_at) : "—"}
              />
            </>
          )}
          {showDelivery && (
            <>
              <Info label="DELIVERY INFO FROM" value={form.delivery_info_from} />
              <Info
                label="DELIVERY DATE / HR"
                value={form.delivery_info_at ? formatDateTime(form.delivery_info_at) : "—"}
              />
            </>
          )}
          <Info
            label="TOTAL QTY"
            value={`${formatNumber(form.total_qty)} unit/parts`}
          />
          <Info
            label="SELISIH STD → REAL"
            value={`${formatVariance(form.total_variance_hours)} jam`}
          />
          <Info label="DIBUAT" value={formatCommence(form.created_at)} />
        </div>

        {form.notes && (
          <div className="border-b border-rule pb-5">
            <div className="eyebrow text-[9.5px] tracking-[0.14em]">CATATAN</div>
            <p className="mt-1.5 text-[14px] leading-relaxed text-body">
              {form.notes}
            </p>
          </div>
        )}

        {/* Section tables */}
        {showReceiving && (
          <RdLinesTable title="Tabel Receiving" lines={receiving} />
        )}
        {showDelivery && (
          <RdLinesTable title="Tabel Delivery" lines={delivery} />
        )}
      </div>
    </div>
  );
}
