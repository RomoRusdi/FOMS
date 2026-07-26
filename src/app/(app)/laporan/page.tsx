import { Masthead } from "@/components/layout/masthead";
import { PagePlaceholder } from "@/components/page-placeholder";

export default function LaporanPage() {
  return (
    <div className="flex flex-col">
      <Masthead eyebrow="PT KECAP · FINANCIAL OPERATION" title="Laporan" />
      <PagePlaceholder
        title="Laporan Operasional"
        description="Buat laporan biaya per kapal dengan item tak terbatas (kategori, qty, harga, subtotal) dan export Excel/PDF. Mengikuti PRD Module 3."
      />
    </div>
  );
}
