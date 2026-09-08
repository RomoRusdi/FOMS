"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Download } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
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

const uInput = "field";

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
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div
        className={cn(
          "eyebrow text-[11px] tracking-[0.09em] text-faint",
          accent && "text-brand-strong",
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
      <PageHeader
        back={{ href: "/kwitansi", label: "Semua kwitansi" }}
        title="Buat Kwitansi"
        subtitle={<span className="tabnum">Nomor {initialNumber}</span>}
        desktopActionsOnly
        actions={
          <>
            <button
              onClick={() => submit("Draft")}
              disabled={pending}
              className="btn btn-outline"
            >
              Simpan draft
            </button>
            <button
              onClick={() => submit("Lunas")}
              disabled={pending}
              className="btn btn-primary"
            >
              Generate &amp; simpan
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-4 p-5 md:gap-[18px] md:p-8 lg:flex-row lg:items-start">
        {/* Form */}
        <div className="card flex min-w-0 flex-1 flex-col gap-5 p-5 md:p-[22px]">
          <div className="eyebrow text-[12px] tracking-[0.09em]">Data kwitansi</div>

          <div className="flex flex-col gap-5 sm:flex-row">
            <Field label="Nomor">
              <div className="field flex items-center justify-between gap-3">
                <span className="text-[17px] font-bold tabnum text-ink">
                  {initialNumber}
                </span>
                <span className="chip chip-amber">Otomatis</span>
              </div>
            </Field>
            <Field label="Tanggal">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="field font-semibold"
              />
            </Field>
          </div>

          <Field label="Nama PT" accent={!!companyName}>
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  "field flex w-full items-center justify-between gap-3 text-left outline-none",
                  companyName && "border-brand",
                )}
              >
                <span
                  className={cn(
                    "truncate text-[16px] font-semibold",
                    companyName ? "text-ink" : "text-faint",
                  )}
                >
                  {companyName || "Pilih perusahaan"}
                </span>
                <ChevronDown className="size-4 flex-none text-faint" strokeWidth={2.2} />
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
            <Field label="Nominal">
              <div className="field flex items-center gap-2 py-2">
                <span className="text-[13px] font-bold text-faint">Rp</span>
                <input
                  inputMode="numeric"
                  value={amount ? formatNumber(amount) : ""}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "");
                    setAmount(digits ? parseInt(digits, 10) : 0);
                  }}
                  placeholder="0"
                  className="w-full bg-transparent text-[22px] font-extrabold tracking-[-0.02em] tabnum text-ink outline-none placeholder:font-normal placeholder:text-faint"
                />
              </div>
            </Field>
            <Field label="Kapal · opsional">
              <DropdownMenu>
                <DropdownMenuTrigger className="field flex w-full items-center justify-between gap-3 text-left outline-none">
                  <span
                    className={cn(
                      "truncate text-[15px] font-semibold",
                      vesselName ? "text-ink" : "text-faint",
                    )}
                  >
                    {vesselName || "Tanpa kapal"}
                  </span>
                  <ChevronDown
                    className="size-4 flex-none text-faint"
                    strokeWidth={2.2}
                  />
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

          <Field label="Keperluan">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Jasa bongkar muat kargo…"
              className="field min-h-[84px] resize-y leading-relaxed"
            />
          </Field>

          <div className="flex flex-col gap-5 border-t border-line pt-5">
            <div className="eyebrow text-[12px] tracking-[0.09em]">
              Rekening &amp; penandatangan
            </div>
            <Field label="Bank">
              <input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Bank Central Asia (BCA)"
                className={uInput}
              />
            </Field>
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
              <Field label="Atas nama">
                <input
                  value={bankAccountName}
                  onChange={(e) => setBankAccountName(e.target.value)}
                  placeholder="Nama pemilik rekening"
                  className={uInput}
                />
              </Field>
              <Field label="No. rekening">
                <input
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  placeholder="0000000000"
                  className={uInput}
                />
              </Field>
            </div>
            <Field label="Nama penandatangan">
              <input
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="Nama penandatangan"
                className={uInput}
              />
            </Field>
          </div>

          <div className="rounded-lg border-l-4 border-brand bg-shell px-4 py-3.5">
            <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
              Terbilang · dihitung otomatis
            </div>
            <div className="mt-1.5 text-[16px] font-semibold italic leading-snug text-ink">
              {amountWords}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="card flex w-full flex-col gap-3.5 p-5 md:p-[22px] lg:w-[512px] lg:flex-none">
          <div className="flex items-center justify-between gap-3">
            <div className="eyebrow text-[12px] tracking-[0.09em]">
              Preview dokumen
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleDownloadPdf}
                disabled={pdfBusy}
                className="btn btn-sm btn-outline"
              >
                <Download className="size-3.5" strokeWidth={2.2} />
                {pdfBusy ? "…" : "PDF"}
              </button>
              <button onClick={stub} className="btn btn-sm btn-outline text-meta">
                Word
              </button>
            </div>
          </div>
          <KwitansiPaper settings={settings} data={pdfData} />
        </div>
      </div>

      {/* Mobile action bar (covers the tab bar on the create screen) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2.5 border-t border-line bg-surface px-5 pb-5 pt-3 shadow-[0_-4px_16px_-8px_rgba(15,23,42,0.25)] md:hidden">
        <button
          onClick={() => submit("Draft")}
          disabled={pending}
          className="btn btn-outline flex-none"
        >
          Draft
        </button>
        <button
          onClick={() => submit("Lunas")}
          disabled={pending}
          className="btn btn-primary flex-1"
        >
          Generate &amp; simpan
        </button>
      </div>
    </div>
  );
}
