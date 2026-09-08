"use client";

import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  downloadRdFormPdf,
  preloadRdPdf,
  shareRdFormPdf,
} from "@/lib/pdf/rd-actions";
import type { Settings } from "@/lib/settings";
import type { RdForm } from "@/lib/types";
import { cn } from "@/lib/utils";
import { fetchRdFormForPdf } from "@/app/(app)/rd/actions";

/**
 * "PDF ↓" + "Bagikan" for a form. Pass `form` (detail, already has lines) or
 * `formId` (list rows — fetches lines on demand). Preloads the renderer so the
 * iOS share sheet fires inside the user-gesture window.
 */
export function RdPdfButtons({
  form,
  formId,
  settings,
  size = "sm",
  className,
}: {
  form?: RdForm;
  formId?: string;
  settings: Settings;
  /** "sm" for table rows, "md" for the page header. */
  size?: "sm" | "md";
  className?: string;
}) {
  const [busy, setBusy] = useState<null | "pdf" | "share">(null);

  useEffect(() => {
    preloadRdPdf();
  }, []);

  async function resolveForm(): Promise<RdForm | null> {
    if (form) return form;
    if (formId) return await fetchRdFormForPdf(formId);
    return null;
  }

  async function run(kind: "pdf" | "share") {
    setBusy(kind);
    try {
      const f = await resolveForm();
      if (!f) {
        toast.error("Form tidak ditemukan");
        return;
      }
      if (!f.lines?.length) {
        toast.error("Form belum punya baris untuk dicetak");
        return;
      }
      if (kind === "pdf") await downloadRdFormPdf(f, settings);
      else await shareRdFormPdf(f, settings);
    } catch {
      toast.error("Gagal membuat PDF");
    } finally {
      setBusy(null);
    }
  }

  const btn = cn("btn btn-outline", size === "sm" && "btn-sm");

  return (
    <div
      className={cn("flex items-center gap-2", className)}
      onPointerEnter={() => preloadRdPdf()}
    >
      <button onClick={() => run("pdf")} disabled={busy !== null} className={btn}>
        <Download className="size-3.5" strokeWidth={2.2} />
        {busy === "pdf" ? "…" : "PDF"}
      </button>
      <button onClick={() => run("share")} disabled={busy !== null} className={btn}>
        <Share2 className="size-3.5" strokeWidth={2.2} />
        {busy === "share" ? "…" : "Bagikan"}
      </button>
    </div>
  );
}
