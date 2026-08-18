import { deliverBlob, shareBlob } from "@/lib/pdf/share";
import type { OpReport } from "@/lib/types";

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Warm the (lazy) Excel builder so a later click generates quickly. */
export function preloadOpXlsx() {
  return import("./op-report-xlsx");
}

async function makeXlsx(report: OpReport) {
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
