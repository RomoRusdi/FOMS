// Data laporan gaya Laporan Oto → isian op_reports. Seksi/item ditulis juga supaya daftar, total & laporan lama tetap jalan.
import type { OpReportStatus } from "@/lib/types";
import lap from "./laporan-excel.js";

interface Baris { desc: string; qtyText: string; harga: number | null; jumlah: number }
interface Seksi { judul: string; subtotalLabel: string; baris: Baris[] }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function keInput(data: any, teks: string, status: OpReportStatus) {
  const s = lap.susun(data);
  return {
    company_name: s.perusahaan,
    period_label: s.periode || "Tanpa tanggal",
    title: "Laporan Biaya Operasional",
    notes: "",
    status,
    teks,
    data,
    sections: (s.bagian as Seksi[]).map((b, si) => ({
      title: b.judul,
      subtotal_label: b.subtotalLabel,
      sort_order: si,
      items: b.baris.map((r, ii) => {
        const m = /^(\S+)\s*(.*)$/.exec(r.qtyText.trim()); // "2 Shift" → 2 + "Shift"
        const qty = m ? parseFloat(m[1].replace(",", ".")) : NaN;
        return {
          description: r.desc || "-",
          qty: Number.isFinite(qty) ? qty : null,
          unit: m ? m[2] : "",
          unit_price: r.harga != null && Number.isInteger(r.harga) ? r.harga : null,
          amount: r.jumlah,
          sort_order: ii,
        };
      }),
    })),
  };
}
