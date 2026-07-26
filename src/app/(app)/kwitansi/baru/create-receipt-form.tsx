"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Masthead } from "@/components/layout/masthead";
import { KwitansiPaper } from "@/components/kwitansi/kwitansi-paper";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatNumber } from "@/lib/format";
import { downloadKwitansiPdf, preloadPdf } from "@/lib/pdf/actions";
import type { Settings } from "@/lib/settings";
import { terbilang } from "@/lib/terbilang";
import type { Company, ReceiptStatus, Vessel } from "@/lib/types";
import { receiptSchema } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { createReceipt } from "./actions";

interface Initial {
  companyId: string;
  vesselId: string;
  amount: number;
  description: string;
}

const uInput =
  "w-full border-b border-faint bg-transparent pb-2 text-[15px] text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta";

function Field({
  label,
  accent,
  children,
}: {
  label: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div
        className={cn(
          "eyebrow text-[10.5px] tracking-[0.14em]",
          accent && "text-brand",
        )}
      >
        {label}
      </div>
      {children}
    </div>
  );
}

export function CreateReceiptForm({
  companies,
  vessels,
  initialNumber,
  initialDate,
  initial,
  settings,
}: {
  companies: Company[];
  vessels: Vessel[];
  initialNumber: string;
  initialDate: string;
  initial: Initial;
  settings: Settings;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [pdfBusy, setPdfBusy] = useState(false);

  const [companyId, setCompanyId] = useState(initial.companyId);
  const [vesselId, setVesselId] = useState(initial.vesselId);
  const [date, setDate] = useState(initialDate);
  const [amount, setAmount] = useState(initial.amount);
  const [description, setDescription] = useState(initial.description);
  const [bankName, setBankName] = useState(settings.bankName);
  const [bankAccountName, setBankAccountName] = useState(settings.bankAccountName);
  const [bankAccountNumber, setBankAccountNumber] = useState(
    settings.bankAccountNumber,
  );
  const [signerName, setSignerName] = useState(settings.signerName);

  useEffect(() => {
    preloadPdf();
  }, []);

  const companyName =
    companies.find((c) => c.id === companyId)?.company_name ?? "";
  const vesselName = vessels.find((v) => v.id === vesselId)?.vessel_name ?? null;
  const amountWords = amount > 0 ? terbilang(amount) : "—";

  const pdfData = {
    number: initialNumber,
    date,
    companyName,
    amount,
    amountWords,
    description,
    vesselName,
    bankName,
    bankAccountName,
    bankAccountNumber,
    signerName,
  };

  function submit(status: ReceiptStatus) {
    const parsed = receiptSchema.safeParse({
      companyId,
      date,
      amount,
      description,
      vesselId: vesselId || null,
      status,
      bankName,
      bankAccountName,
      bankAccountNumber,
      signerName,
    });
    if (!parsed.success) {
      toast.error("Lengkapi data kwitansi", {
        description: parsed.error.issues[0]?.message,
      });
      return;
    }
    startTransition(async () => {
      const res = await createReceipt(parsed.data);
      if (!res.ok) {
        toast.error("Gagal menyimpan", { description: res.error });
        return;
      }
      toast.success(status === "Draft" ? "Draft disimpan" : "Kwitansi dibuat", {
        description: `Nomor ${res.number}${res.demo ? " · mode demo (tidak tersimpan)" : ""}`,
      });
      router.push("/kwitansi");
      router.refresh();
    });
  }

  async function handleDownloadPdf() {
    if (!companyId || amount <= 0) {
      toast.error("Lengkapi data", {
        description: "Pilih PT dan isi nominal sebelum mengunduh PDF.",
      });
      return;
    }
    setPdfBusy(true);
    try {
      await downloadKwitansiPdf(pdfData, settings);
    } catch {
      toast.error("Gagal membuat PDF");
    } finally {
      setPdfBusy(false);
    }
  }

  const stub = () =>
    toast.info("Export Word", {
      description: "Export Word aktif setelah template .docx disambungkan.",
    });

  return (
    <div className="flex min-h-full flex-col pb-24 md:pb-0">
      <Masthead
        eyebrow="KWITANSI / BARU"
        title="Buat Kwitansi"
        actions={
          <>
            <button
              onClick={() => submit("Draft")}
              disabled={pending}
              className="text-[12px] font-bold tracking-[0.1em] text-meta hover:text-ink disabled:opacity-50"
            >
              SIMPAN DRAFT
            </button>
            <button
              onClick={() => submit("Lunas")}
              disabled={pending}
              className="bg-brand px-5 py-3 text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-brand-strong disabled:opacity-60"
            >
              GENERATE &amp; SIMPAN
            </button>
          </>
        }
      />

      <div className="flex flex-1 flex-col md:flex-row">
        {/* Form */}
        <div className="flex flex-col gap-6 border-b border-rule px-5 py-6 md:flex-1 md:border-b-0 md:border-r md:px-8">
          <div className="eyebrow text-[10.5px] tracking-[0.18em]">
            DATA KWITANSI
          </div>

          <div className="flex flex-col gap-6 sm:flex-row">
            <Field label="NOMOR">
              <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
                <span className="text-[19px] font-extrabold tabnum text-ink">
                  {initialNumber}
                </span>
                <span className="text-[9.5px] font-extrabold tracking-[0.12em] text-brand">
                  OTOMATIS
                </span>
              </div>
            </Field>
            <Field label="TANGGAL">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="border-b border-faint bg-transparent pb-2 text-[17px] font-semibold text-ink outline-none focus:border-b-2 focus:border-brand"
              />
            </Field>
          </div>

          <Field label="NAMA PT · TERPILIH" accent={!!companyName}>
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  "flex w-full items-baseline justify-between pb-2 outline-none",
                  companyName ? "border-b-2 border-brand" : "border-b border-faint",
                )}
              >
                <span
                  className={cn(
                    "truncate text-[21px] font-bold",
                    companyName ? "text-ink" : "text-meta",
                  )}
                >
                  {companyName || "Pilih perusahaan"}
                </span>
                <span className="flex-none text-meta">⌄</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-h-72 overflow-y-auto">
                {companies.map((c) => (
                  <DropdownMenuItem key={c.id} onClick={() => setCompanyId(c.id)}>
                    {c.company_name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </Field>

          <div className="flex flex-col gap-6 sm:flex-row">
            <Field label="NOMINAL">
              <div className="flex items-baseline gap-2 border-b border-faint pb-2 focus-within:border-b-2 focus-within:border-brand">
                <span className="text-[13px] font-bold text-meta">RP</span>
                <input
                  inputMode="numeric"
                  value={amount ? formatNumber(amount) : ""}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "");
                    setAmount(digits ? parseInt(digits, 10) : 0);
                  }}
                  placeholder="0"
                  className="w-full bg-transparent text-[26px] font-extrabold tracking-[-0.02em] tabnum text-ink outline-none placeholder:font-normal placeholder:text-meta"
                />
              </div>
            </Field>
            <Field label="KAPAL · OPSIONAL">
              <DropdownMenu>
                <DropdownMenuTrigger className="flex w-full items-baseline justify-between border-b border-faint pb-2 outline-none">
                  <span
                    className={cn(
                      "truncate text-[17px] font-semibold",
                      vesselName ? "text-ink" : "text-meta",
                    )}
                  >
                    {vesselName || "Tanpa kapal"}
                  </span>
                  <span className="flex-none text-meta">⌄</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="max-h-72 overflow-y-auto">
                  <DropdownMenuItem onClick={() => setVesselId("")}>
                    Tanpa kapal
                  </DropdownMenuItem>
                  {vessels.map((v) => (
                    <DropdownMenuItem key={v.id} onClick={() => setVesselId(v.id)}>
                      {v.vessel_name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </Field>
          </div>

          <Field label="KEPERLUAN">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Jasa bongkar muat kargo…"
              className="min-h-[62px] w-full resize-y border-b border-faint bg-transparent pb-3 text-[15px] leading-relaxed text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta"
            />
          </Field>

          <div className="flex flex-col gap-5">
            <div className="eyebrow text-[10.5px] tracking-[0.18em]">
              REKENING &amp; PENANDATANGAN
            </div>
            <Field label="BANK">
              <input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Bank Central Asia (BCA)"
                className={uInput}
              />
            </Field>
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
              <Field label="ATAS NAMA">
                <input
                  value={bankAccountName}
                  onChange={(e) => setBankAccountName(e.target.value)}
                  placeholder="Nama pemilik rekening"
                  className={uInput}
                />
              </Field>
              <Field label="NO. REKENING">
                <input
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  placeholder="0000000000"
                  className={uInput}
                />
              </Field>
            </div>
            <Field label="NAMA PENANDATANGAN">
              <input
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="Nama penandatangan"
                className={uInput}
              />
            </Field>
          </div>

          <div className="border-y border-rule py-4">
            <div className="eyebrow text-[10.5px] tracking-[0.16em]">
              TERBILANG · DIHITUNG OTOMATIS
            </div>
            <div className="mt-2 text-[18px] font-bold italic leading-snug text-ink">
              {amountWords}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="flex w-full flex-col gap-3.5 px-5 py-6 md:w-[512px] md:flex-none md:px-8">
          <div className="flex items-baseline justify-between">
            <div className="eyebrow text-[10.5px] tracking-[0.18em]">
              PREVIEW DOKUMEN
            </div>
            <div className="flex gap-4 text-[11px] font-bold tracking-[0.1em]">
              <button
                onClick={handleDownloadPdf}
                disabled={pdfBusy}
                className="text-brand disabled:opacity-50"
              >
                {pdfBusy ? "…" : "PDF ↓"}
              </button>
              <button onClick={stub} className="text-meta">
                WORD ↓
              </button>
            </div>
          </div>
          <KwitansiPaper settings={settings} data={pdfData} />
        </div>
      </div>

      {/* Mobile action bar (covers the tab bar on the create screen) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t-2 border-ink bg-paper px-5 py-3 md:hidden">
        <button
          onClick={() => submit("Draft")}
          disabled={pending}
          className="text-[11.5px] font-bold tracking-[0.1em] text-meta disabled:opacity-50"
        >
          DRAFT
        </button>
        <button
          onClick={() => submit("Lunas")}
          disabled={pending}
          className="flex-1 bg-brand py-3.5 text-center text-[12px] font-bold tracking-[0.1em] text-on-ink disabled:opacity-60"
        >
          GENERATE &amp; SIMPAN
        </button>
      </div>
    </div>
  );
}
