import Buat from "@/components/laporan/oto/Buat.jsx";
import { getSettings } from "@/lib/data/settings";

export const metadata = { title: "Buat Laporan Biaya · FOMS" };

export default async function BuatLaporanPage() {
  const settings = await getSettings();
  return <Buat pt={settings.companyName || ""} ai={!!process.env.GEMINI_KEY} />;
}
