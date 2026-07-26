import { cn } from "@/lib/utils";
import type { ReceiptStatus } from "@/lib/types";

// Editorial: status is uppercase colored text, not a chip.
const STYLES: Record<ReceiptStatus, string> = {
  Lunas: "text-ink",
  Pending: "text-brand",
  Draft: "text-meta",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ReceiptStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-[10.5px] font-extrabold uppercase tracking-[0.12em]",
        STYLES[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
