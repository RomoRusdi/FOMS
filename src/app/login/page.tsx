import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Masuk · FOMS" };

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-[22px] font-extrabold tabnum leading-none">{value}</div>
      <div className="mt-1 text-[9.5px] font-bold tracking-[0.14em] text-[#a89c88]">
        {label}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh bg-paper">
      {/* Editorial ink panel */}
      <div className="relative hidden w-[46%] flex-col justify-between bg-ink p-12 text-on-ink lg:flex">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a89c88]">
            PT KECAP · FINANCIAL OPERATION
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center bg-paper text-[22px] font-extrabold text-ink">
              K
            </div>
            <span className="text-[17px] font-extrabold tracking-[-0.02em]">
              FOMS
            </span>
          </div>
        </div>

        <div>
          <h2 className="max-w-md text-[40px] font-extrabold leading-[1.02] tracking-[-0.04em]">
            Kwitansi, laporan, dan dashboard keuangan dalam satu tempat.
          </h2>
          <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-[#a89c88]">
            Otomatisasi administrasi bongkar muat — nomor kwitansi & terbilang
            otomatis, PDF sekali klik, rekap bulanan realtime.
          </p>
        </div>

        <div className="flex gap-9">
          <Stat value="150" label="KWITANSI" />
          <Stat value="Rp 550jt" label="PENGELUARAN" />
          <Stat value="25" label="PERUSAHAAN" />
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-[380px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center bg-ink text-[20px] font-extrabold text-on-ink">
              K
            </div>
            <span className="text-[17px] font-extrabold tracking-[-0.02em] text-ink">
              PT KECAP FOMS
            </span>
          </div>
          <div className="eyebrow text-[11px] tracking-[0.18em]">MASUK</div>
          <h1 className="mt-2 text-[34px] font-extrabold tracking-[-0.03em] text-ink">
            Masuk ke akun Anda
          </h1>
          <p className="mb-8 mt-2 text-[13px] text-body">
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
