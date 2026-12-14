import { deliverBlob, shareBlob } from "@/lib/pdf/share";
import type { OpReport } from "@/lib/types";

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Warm the (lazy) Excel builder so a later click generates quickly. */
export function preloadOpXlsx() {
  return import("./op-report-xlsx");
}

/** Excel format Laporan Oto (warna per kategori), untuk laporan dari pesan WhatsApp. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function xlsxOto(data: any) {
  const [{ default: ExcelJS }, { default: L }] = await Promise.all([
    import("exceljs"),
    import("@/lib/wa/laporan-excel.js"),
  ]);
  const buf = await L.buatWorkbook(ExcelJS, data).xlsx.writeBuffer();
  const n = String(data.namaFile || "").trim().replace(/[/\\:*?"<>|]+/g, "_");
  const name = n ? (/\.xlsx$/i.test(n) ? n : n + ".xlsx") : L.namaFile(data);
  return { blob: new Blob([buf], { type: XLSX_MIME }), name };
}

async function makeXlsx(report: OpReport) {
  if (report.data) return xlsxOto(report.data);
  const { buildOpReportBlob, opReportFilename } = await import("./op-report-xlsx");
  const blob = await buildOpReportBlob(report);
  return { blob, name: opReportFilename(report) };
}

/** Save the .xlsx (iOS share sheet / desktop-Android download). */
export async function downloadOpReportXlsx(report: OpReport): Promise<void> {
  const { blob, name } = await makeXlsx(report);
  await deliverBlob(blob, name, XLSX_MIME);
}

/** Explicit "Bagikan" — native share where available, else download. */
export async function shareOpReportXlsx(report: OpReport): Promise<void> {
  const { blob, name } = await makeXlsx(report);
  await shareBlob(blob, name, XLSX_MIME);
}
