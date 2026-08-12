"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Masthead } from "@/components/layout/masthead";
import { KwitansiPaper } from "@/components/kwitansi/kwitansi-paper";
import { formatReceiptNumber } from "@/lib/receipt-number";
import type { Settings } from "@/lib/settings";
import { terbilang } from "@/lib/terbilang";
import { settingsSchema } from "@/lib/validators";
import { updateSettings } from "./actions";

const uInput =
  "w-full border-b border-faint bg-transparent pb-2 text-[15px] text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta";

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
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="eyebrow text-[10.5px] tracking-[0.14em]">{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={uInput}
      />
      {hint && <div className="text-[11px] text-meta">{hint}</div>}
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
    <div className="flex flex-col gap-5 border-t border-rule pt-5">
      <div className="eyebrow text-[10.5px] tracking-[0.18em]">{title}</div>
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
      <Masthead
        eyebrow="PT KECAP · PENGATURAN"
        title="Pengaturan"
        actions={
          <button
            onClick={save}
            disabled={pending}
            className="bg-ink px-5 py-3 text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-ink/90 disabled:opacity-60"
          >
            {pending ? "MENYIMPAN…" : "SIMPAN"}
          </button>
        }
      />

      <div className="flex flex-1 flex-col md:flex-row">
        {/* Form */}
        <div className="flex flex-col gap-5 border-b border-rule px-5 py-6 md:flex-1 md:border-b-0 md:border-r md:px-8">
          <Section title="IDENTITAS PERUSAHAAN">
            <Field
              label="NAMA PERUSAHAAN"
              value={s.companyName}
              onChange={(v) => set({ companyName: v })}
              placeholder="PT. Anugrah Permata Samudra"
              hint="Dipakai sebagai kop pada PDF R/D Form."
            />
            <Field
              label="ALAMAT PERUSAHAAN"
              value={s.companyAddress}
              onChange={(v) => set({ companyAddress: v })}
              placeholder="Jl. …, Kota"
            />
          </Section>

          <Section title="UMUM">
            <Field
              label="KOTA (TEMPAT & TANGGAL)"
              value={s.city}
              onChange={(v) => set({ city: v })}
              placeholder="Jakarta"
              hint="Tampil sebagai: JAKARTA, 19 Juli 2026"
            />
          </Section>

          <Section title="REKENING PEMBAYARAN">
            <Field
              label="BANK"
              value={s.bankName}
              onChange={(v) => set({ bankName: v })}
              placeholder="Bank Central Asia (BCA)"
            />
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
              <Field
                label="ATAS NAMA"
                value={s.bankAccountName}
                onChange={(v) => set({ bankAccountName: v })}
                placeholder="Nama pemilik rekening"
              />
              <Field
                label="NO. REKENING"
                value={s.bankAccountNumber}
                onChange={(v) => set({ bankAccountNumber: v })}
                placeholder="0000000000"
              />
            </div>
          </Section>

          <Section title="PENANDATANGAN">
            <Field
              label="NAMA PENANDATANGAN"
              value={s.signerName}
              onChange={(v) => set({ signerName: v })}
              placeholder="Nama penandatangan"
            />
          </Section>

          <Section title="NOMOR KWITANSI">
            <Field
              label="POLA NOMOR"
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
        <div className="flex w-full flex-col gap-3.5 px-5 py-6 md:w-[512px] md:flex-none md:px-8">
          <div className="eyebrow text-[10.5px] tracking-[0.18em]">
            PREVIEW KWITANSI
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
