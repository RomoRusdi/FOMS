import { StatusBadge } from "@/components/status-badge";
import { formatRupiah, formatDateShort } from "@/lib/format";
import type { Receipt } from "@/lib/types";

/** Rows for the "Kwitansi Terbaru" panel — the card header lives in <Panel>. */
export function RecentReceipts({ receipts }: { receipts: Receipt[] }) {
  if (receipts.length === 0) {
    return (
      <div className="py-8 text-center text-[13px] text-meta">
        Belum ada kwitansi.
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-hairline">
      {receipts.map((r) => (
        <div key={r.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] font-semibold text-ink">
              {r.company_name}
            </div>
            <div className="mt-0.5 truncate text-[12px] tabnum text-meta">
              {r.receipt_number} · {formatDateShort(r.payment_date)}
            </div>
          </div>
          <div className="flex-none text-right text-[14px] font-bold tabnum text-ink">
            {formatRupiah(r.payment_amount)}
          </div>
          <StatusBadge status={r.status} className="flex-none" />
        </div>
      ))}
    </div>
  );
}
