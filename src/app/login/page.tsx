import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Masuk · FOMS" };

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-[22px] font-bold tabnum leading-none">{value}</div>
      <div className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
        {label}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh bg-page">
      {/* Ink panel */}
      <div className="relative hidden w-[46%] flex-col justify-between bg-ink p-12 text-on-ink lg:flex">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-faint">
            PT Kecap · Financial Operation
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-[12px] bg-brand text-[20px] font-bold text-white">
              K
            </div>
            <span className="text-[17px] font-bold tracking-[-0.02em]">FOMS</span>
          </div>
        </div>

        <div>
          <h2 className="max-w-md text-[38px] font-bold leading-[1.08] tracking-[-0.03em]">
            Kwitansi, form R/D, dan laporan biaya dalam satu tempat.
          </h2>
          <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-faint">
            Otomatisasi administrasi bongkar muat — nomor kwitansi &amp;
            terbilang otomatis, PDF sekali klik, rekap bulanan realtime.
          </p>
        </div>

        <div className="flex gap-10">
          <Stat value="150" label="Kwitansi" />
          <Stat value="Rp 550jt" label="Pengeluaran" />
          <Stat value="25" label="Perusahaan" />
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="card w-full max-w-[400px] p-7 md:p-8">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-[11px] bg-brand text-[18px] font-bold text-white">
              K
            </div>
            <span className="text-[16px] font-bold tracking-[-0.02em] text-ink">
              PT Kecap FOMS
            </span>
          </div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Masuk ke akun Anda
          </h1>
          <p className="mb-7 mt-1.5 text-[13.5px] text-meta">
            Selamat datang kembali. Silakan masuk untuk melanjutkan.
          </p>
          <Suspense>
            <LoginForm configured={isSupabaseConfigured} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
