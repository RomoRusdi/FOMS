"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { KwitansiPaper } from "@/components/kwitansi/kwitansi-paper";
import { formatReceiptNumber } from "@/lib/receipt-number";
import type { Settings } from "@/lib/settings";
import { terbilang } from "@/lib/terbilang";
import { settingsSchema } from "@/lib/validators";
import { updateSettings } from "./actions";

const uInput = "field";

function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
        {label}
      </div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={uInput}
      />
      {hint && <div className="text-[12px] text-meta">{hint}</div>}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col gap-4 p-5">
      <div className="eyebrow text-[12px] tracking-[0.09em]">{title}</div>
      {children}
    </div>
  );
}

export function SettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [s, setS] = useState<Settings>(initial);
  const set = (patch: Partial<Settings>) => setS((p) => ({ ...p, ...patch }));

  const numberExample = s.receiptPattern.trim()
    ? formatReceiptNumber(9, new Date(), s.receiptPattern)
    : "—";

  function save() {
    const parsed = settingsSchema.safeParse(s);
    if (!parsed.success) {
      toast.error("Periksa data", {
        description: parsed.error.issues[0]?.message,
      });
      return;
    }
    startTransition(async () => {
      const res = await updateSettings(parsed.data);
      if (!res.ok) {
        toast.error("Gagal menyimpan", { description: res.error });
        return;
      }
      toast.success("Pengaturan disimpan", {
        description: res.demo
          ? "Mode demo — tidak tersimpan permanen."
          : "Kwitansi baru akan memakai data ini.",
      });
      router.refresh();
    });
  }

  return (
    <div className="flex min-h-full flex-col pb-24 md:pb-0">
      <PageHeader
        title="Pengaturan"
        subtitle="Identitas perusahaan, rekening, dan pola nomor kwitansi"
        actions={
          <button
            onClick={save}
            disabled={pending}
            className="btn btn-primary"
          >
            {pending ? "Menyimpan…" : "Simpan"}
          </button>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8 lg:flex-row lg:items-start">
        {/* Form */}
        <div className="flex min-w-0 flex-1 flex-col gap-4 md:gap-[18px]">
          <Section title="Identitas perusahaan">
            <Field
              label="Nama perusahaan"
              value={s.companyName}
              onChange={(v) => set({ companyName: v })}
              placeholder="PT. Anugrah Permata Samudra"
              hint="Dipakai sebagai kop pada PDF R/D Form."
            />
            <Field
              label="Alamat perusahaan"
              value={s.companyAddress}
              onChange={(v) => set({ companyAddress: v })}
              placeholder="Jl. …, Kota"
            />
          </Section>

          <Section title="Umum">
            <Field
              label="Kota (tempat & tanggal)"
              value={s.city}
              onChange={(v) => set({ city: v })}
              placeholder="Jakarta"
              hint="Tampil sebagai: JAKARTA, 19 Juli 2026"
            />
          </Section>

          <Section title="Rekening pembayaran">
            <Field
              label="Bank"
              value={s.bankName}
              onChange={(v) => set({ bankName: v })}
              placeholder="Bank Central Asia (BCA)"
            />
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
              <Field
                label="Atas nama"
                value={s.bankAccountName}
                onChange={(v) => set({ bankAccountName: v })}
                placeholder="Nama pemilik rekening"
              />
              <Field
                label="No. rekening"
                value={s.bankAccountNumber}
                onChange={(v) => set({ bankAccountNumber: v })}
                placeholder="0000000000"
              />
            </div>
          </Section>

          <Section title="Penandatangan">
            <Field
              label="Nama penandatangan"
              value={s.signerName}
              onChange={(v) => set({ signerName: v })}
              placeholder="Nama penandatangan"
            />
          </Section>

          <Section title="Nomor kwitansi">
            <Field
              label="Pola nomor"
              value={s.receiptPattern}
              onChange={(v) => set({ receiptPattern: v })}
              placeholder="{seq3}/{roman}/{yy}"
              hint="Token: {seq3}=009 · {seq}=9 · {roman}=VII · {month}=07 · {yy}=26 · {yyyy}=2026"
            />
            <div className="text-[13px]">
              <span className="text-meta">Contoh: </span>
              <span className="font-extrabold tabnum text-ink">
                {numberExample}
              </span>
            </div>
          </Section>
        </div>

        {/* Live preview */}
        <div className="card flex w-full flex-col gap-3.5 p-5 md:p-[22px] lg:w-[512px] lg:flex-none">
          <div className="eyebrow text-[12px] tracking-[0.09em]">
            Preview kwitansi
          </div>
          <KwitansiPaper
            settings={s}
            data={{
              number: numberExample,
              date: new Date().toISOString(),
              companyName: "PT. PBM",
              amount: 2_500_000,
              amountWords: terbilang(2_500_000),
              description: "Pemakaian 1 Shift Forklift 15 ton",
              vesselName: null,
            }}
          />
        </div>
      </div>
    </div>
  );
}
