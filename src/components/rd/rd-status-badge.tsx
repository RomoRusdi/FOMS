import type { RdStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Status pill: FINAL (neutral) · DRAFT (amber). Shared by R/D and Laporan. */
const TONE: Record<RdStatus, string> = {
  Draft: "chip-amber",
  Final: "chip-neutral",
};

export function RdStatusBadge({
  status,
  className,
}: {
  status: RdStatus;
  className?: string;
}) {
  return <span className={cn("chip", TONE[status], className)}>{status}</span>;
}
