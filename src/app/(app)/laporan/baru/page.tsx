import { OpReportEditor } from "@/components/laporan/op-report-editor";
import {
  emptySection,
  type EditorInitial,
} from "@/components/laporan/op-editor-types";
import { getSettings } from "@/lib/data/settings";

export const metadata = { title: "Buat Laporan Biaya · FOMS" };

export default async function BuatLaporanPage() {
  const settings = await getSettings();

  const initial: EditorInitial = {
    companyName: settings.companyName || "",
    period: "",
    notes: "",
    sections: [emptySection()],
  };

  return <OpReportEditor mode="create" initial={initial} />;
}
