import { cn } from "@/lib/utils";
import type { ReceiptStatus } from "@/lib/types";

// Terpandu: status is a pill — neutral for settled, amber for anything pending.
const STYLES: Record<ReceiptStatus, string> = {
  Lunas: "chip-neutral",
  Pending: "chip-amber",
  Draft: "bg-shell text-meta",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ReceiptStatus;
  className?: string;
}) {
  return (
    <span className={cn("chip", STYLES[status], className)}>{status}</span>
  );
}
