import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { formatRupiah, formatDateShort } from "@/lib/format";
import type { Receipt } from "@/lib/types";

const COLS = "grid grid-cols-[82px_1fr_auto_76px] items-center gap-3";

export function RecentReceipts({ receipts }: { receipts: Receipt[] }) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink">
          Kwitansi Terbaru
        </h2>
        <Link
          href="/kwitansi"
          className="text-[11px] font-bold tracking-[0.12em] text-brand"
        >
          LIHAT SEMUA →
        </Link>
      </div>

      {/* Desktop grid */}
      <div className="hidden md:block">
        {receipts.map((r) => (
          <div key={r.id} className={`${COLS} border-t border-rule py-2.5`}>
            <div className="text-[12.5px] font-extrabold tabnum text-ink">
              {r.receipt_number}
            </div>
            <div className="truncate text-[13px] text-body">
              {r.company_name}
            </div>
            <div className="text-[13px] font-extrabold tabnum text-ink">
              {formatRupiah(r.payment_amount)}
            </div>
            <div className="text-right">
              <StatusBadge status={r.status} />
            </div>
          </div>
        ))}
      </div>

      {/* Mobile list */}
      <div className="md:hidden">
        {receipts.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between gap-3 border-t border-rule py-3"
          >
            <div className="min-w-0">
              <div className="truncate text-[14px] font-bold text-ink">
                {r.company_name}
              </div>
              <div className="mt-0.5 text-[10.5px] font-bold tracking-[0.08em] text-meta">
                {r.receipt_number} · {formatDateShort(r.payment_date)}
              </div>
            </div>
            <div className="flex-none text-right">
              <div className="text-[14.5px] font-extrabold tabnum text-ink">
                {formatRupiah(r.payment_amount)}
              </div>
              <StatusBadge status={r.status} className="mt-0.5 block" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
