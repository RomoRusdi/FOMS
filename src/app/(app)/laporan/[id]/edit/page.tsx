import { notFound } from "next/navigation";
import { OpReportEditor } from "@/components/laporan/op-report-editor";
import Buat from "@/components/laporan/oto/Buat.jsx";
import {
  emptySection,
  type EditorInitial,
  type SectionDraft,
} from "@/components/laporan/op-editor-types";
import { getOpReportById } from "@/lib/data/op-reports";

export const metadata = { title: "Ubah Laporan · FOMS" };

export default async function EditLaporanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getOpReportById(id);
  if (!report) notFound();
  // Laporan dari pesan WhatsApp → alur Laporan Oto; laporan lama tetap di editor lama.
  if (report.data) {
    return (
      <Buat
        reportId={id}
        awal={{ teks: report.teks ?? "", data: report.data, status: report.status }}
        ai={!!process.env.GEMINI_KEY}
      />
    );
  }

  const sections: SectionDraft[] = (report.sections ?? []).map((s) => ({
    title: s.title,
    subtotal_label: s.subtotal_label,
    items: s.items.map((it) => ({
      description: it.description,
      qty: it.qty != null ? String(it.qty) : "",
      unit: it.unit,
      unit_price: it.unit_price != null ? String(it.unit_price) : "",
      amount: it.amount != null ? String(it.amount) : "",
    })),
  }));

  const initial: EditorInitial = {
    companyName: report.company_name,
    period: report.period_label,
    notes: report.notes,
    sections: sections.length ? sections : [emptySection()],
  };

  return <OpReportEditor mode="edit" reportId={id} initial={initial} />;
}
