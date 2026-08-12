import type { KwitansiPaperData } from "@/components/kwitansi/kwitansi-paper";
import type { Settings } from "@/lib/settings";
import { deliverPdf } from "./share";

/** Warm the (lazy) PDF renderer so a later click generates quickly — important
 *  on iOS where navigator.share must fire within the user-gesture window. */
export function preloadPdf() {
  return import("./kwitansi-pdf");
}

async function makePdf(data: KwitansiPaperData, settings: Settings) {
  const { renderKwitansiBlob, kwitansiFilename } = await import("./kwitansi-pdf");
  const blob = await renderKwitansiBlob(data, settings);
  return { blob, name: kwitansiFilename(data.number) };
}

/** Build a blob object URL + filename (used by the "view" action). */
export async function buildKwitansiObjectUrl(
  data: KwitansiPaperData,
  settings: Settings,
): Promise<{ url: string; name: string }> {
  const { blob, name } = await makePdf(data, settings);
  return { url: URL.createObjectURL(blob), name };
}

/**
 * Save/deliver the kwitansi PDF (iOS share sheet / desktop-Android download).
 * Delegates to the shared helper so kwitansi & R/D behave identically.
 */
export async function downloadKwitansiPdf(
  data: KwitansiPaperData,
  settings: Settings,
): Promise<void> {
  const { blob, name } = await makePdf(data, settings);
  await deliverPdf(blob, name);
}
