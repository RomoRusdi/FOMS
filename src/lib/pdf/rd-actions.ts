import type { Settings } from "@/lib/settings";
import type { RdForm } from "@/lib/types";
import { deliverPdf, sharePdf } from "./share";

/** Warm the (lazy) R/D PDF renderer so a later click generates quickly —
 *  important on iOS where navigator.share must fire within the gesture window. */
export function preloadRdPdf() {
  return import("./rd-form-pdf");
}

async function makeRdPdf(form: RdForm, settings: Settings) {
  const { renderRdFormBlob, rdFormFilename } = await import("./rd-form-pdf");
  const blob = await renderRdFormBlob(form, settings);
  return { blob, name: rdFormFilename(form.form_number) };
}

/** Build a blob object URL + filename (for a "view in new tab" action). */
export async function buildRdFormObjectUrl(
  form: RdForm,
  settings: Settings,
): Promise<{ url: string; name: string }> {
  const { blob, name } = await makeRdPdf(form, settings);
  return { url: URL.createObjectURL(blob), name };
}

/** Save the PDF (iOS share sheet / desktop-Android download). */
export async function downloadRdFormPdf(
  form: RdForm,
  settings: Settings,
): Promise<void> {
  const { blob, name } = await makeRdPdf(form, settings);
  await deliverPdf(blob, name);
}

/** Explicit "Bagikan" — native share where available, else download. */
export async function shareRdFormPdf(
  form: RdForm,
  settings: Settings,
): Promise<void> {
  const { blob, name } = await makeRdPdf(form, settings);
  await sharePdf(blob, name);
}
