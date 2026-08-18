"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  downloadOpReportXlsx,
  preloadOpXlsx,
  shareOpReportXlsx,
} from "@/lib/excel/actions";
import type { OpReport } from "@/lib/types";
import { cn } from "@/lib/utils";
import { fetchOpReportForExcel } from "@/app/(app)/laporan/actions";

/**
 * "EXCEL ↓" + "Bagikan" for a report. Pass `report` (detail, already has
 * sections) or `reportId` (list rows — fetches on demand).
 */
export function OpExcelButtons({
  report,
  reportId,
  className,
}: {
  report?: OpReport;
  reportId?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState<null | "xlsx" | "share">(null);

  useEffect(() => {
    preloadOpXlsx();
  }, []);

  async function resolve(): Promise<OpReport | null> {
    if (report) return report;
    if (reportId) return await fetchOpReportForExcel(reportId);
    return null;
  }

  async function run(kind: "xlsx" | "share") {
    setBusy(kind);
    try {
      const r = await resolve();
      if (!r) {
        toast.error("Laporan tidak ditemukan");
        return;
      }
      if (!r.sections?.some((s) => s.items.length)) {
        toast.error("Laporan belum punya item untuk diekspor");
        return;
      }
      if (kind === "xlsx") await downloadOpReportXlsx(r);
      else await shareOpReportXlsx(r);
    } catch {
      toast.error("Gagal membuat Excel");
    } finally {
      setBusy(null);
    }
  }

  const btn = "text-[11px] font-bold tracking-[0.1em] disabled:opacity-40";

  return (
    <div
      className={cn("flex items-center gap-3.5", className)}
      onPointerEnter={() => preloadOpXlsx()}
    >
      <button
        onClick={() => run("xlsx")}
        disabled={busy !== null}
        className={cn(btn, "text-brand")}
      >
        {busy === "xlsx" ? "…" : "EXCEL ↓"}
      </button>
      <button
        onClick={() => run("share")}
        disabled={busy !== null}
        className={cn(btn, "text-ink")}
      >
        {busy === "share" ? "…" : "BAGIKAN"}
      </button>
    </div>
  );
}
