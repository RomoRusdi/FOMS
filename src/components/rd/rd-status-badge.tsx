import type { RdStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const TONE: Record<RdStatus, string> = {
  Draft: "text-meta",
  Final: "text-ink",
};

/** Editorial status text: FINAL (ink) · DRAFT (muted). */
export function RdStatusBadge({
  status,
  className,
}: {
  status: RdStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-[10.5px] font-extrabold uppercase tracking-[0.12em]",
        TONE[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
