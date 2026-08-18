/**
 * Shared PDF delivery helpers for kwitansi & R/D modules.
 * Safari ignores <a download> for blob URLs, so on iOS we use the Web Share
 * sheet (Save to Files / WhatsApp / AirDrop). Desktop/Android download.
 */

export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    // iPadOS 13+ reports as desktop Safari but has touch points.
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

function openBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

const PDF_MIME = "application/pdf";

/**
 * Save/deliver a file blob.
 * - iOS: native share sheet (Safari ignores <a download> for blobs).
 * - Desktop / Android: normal file download.
 */
export async function deliverBlob(
  blob: Blob,
  name: string,
  mime: string,
): Promise<void> {
  if (isIOS()) {
    const file = new File([blob], name, { type: mime });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name });
        return;
      } catch (err) {
        // User dismissed the share sheet — that's fine, don't fall back.
        if (err instanceof Error && err.name === "AbortError") return;
        // Any other share failure → fall through to opening the file.
      }
    }
    openBlob(blob); // older iOS without file sharing
    return;
  }
  triggerDownload(blob, name);
}

/**
 * Explicit "share" — try the native share sheet on any capable device
 * (Android/iOS), else fall back to a download. Used by "Bagikan" buttons.
 */
export async function shareBlob(
  blob: Blob,
  name: string,
  mime: string,
): Promise<void> {
  const file = new File([blob], name, { type: mime });
  if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
    }
  }
  triggerDownload(blob, name);
}

/** PDF convenience wrappers (kwitansi & R/D). */
export const deliverPdf = (blob: Blob, name: string) =>
  deliverBlob(blob, name, PDF_MIME);
export const sharePdf = (blob: Blob, name: string) =>
  shareBlob(blob, name, PDF_MIME);
