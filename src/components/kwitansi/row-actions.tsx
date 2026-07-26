"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { KwitansiPaperData } from "@/components/kwitansi/kwitansi-paper";
import {
  buildKwitansiObjectUrl,
  downloadKwitansiPdf,
  preloadPdf,
} from "@/lib/pdf/actions";
import type { Settings } from "@/lib/settings";
import type { Receipt } from "@/lib/types";
import { cn } from "@/lib/utils";
import { deleteReceipt } from "@/app/(app)/kwitansi/actions";

function toPaperData(r: Receipt): KwitansiPaperData {
  return {
    number: r.receipt_number,
    date: r.payment_date,
    companyName: r.company_name,
    amount: r.payment_amount,
    amountWords: r.payment_amount_words,
    description: r.payment_description,
    vesselName: r.vessel_name,
    bankName: r.bank_name,
    bankAccountName: r.bank_account_name,
    bankAccountNumber: r.bank_account_number,
    signerName: r.signer_name,
  };
}

const action = "text-[10.5px] font-bold tracking-[0.1em] disabled:opacity-40";

export function RowActions({
  receipt,
  settings,
  className,
}: {
  receipt: Receipt;
  settings: Settings;
  className?: string;
}) {
  const [busy, setBusy] = useState<null | "view" | "pdf">(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, startDelete] = useTransition();

  useEffect(() => {
    preloadPdf();
  }, []);

  async function handleView() {
    const win = window.open("", "_blank");
    setBusy("view");
    try {
      const { url } = await buildKwitansiObjectUrl(toPaperData(receipt), settings);
      if (win) win.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      win?.close();
      toast.error("Gagal membuka PDF");
    } finally {
      setBusy(null);
    }
  }

  async function handleDownload() {
    setBusy("pdf");
    try {
      await downloadKwitansiPdf(toPaperData(receipt), settings);
    } catch {
      toast.error("Gagal membuat PDF");
    } finally {
      setBusy(null);
    }
  }

  function handleDelete() {
    startDelete(async () => {
      const res = await deleteReceipt(receipt.id);
      if (!res.ok) {
        toast.error("Gagal menghapus", { description: res.error });
        return;
      }
      toast.success("Kwitansi dihapus", {
        description: res.demo ? "Mode demo — tidak tersimpan." : receipt.receipt_number,
      });
      setConfirmOpen(false);
    });
  }

  const soon = (what: string) =>
    toast.info(what, { description: `${what} untuk ${receipt.receipt_number} segera hadir.` });

  return (
    <div className={cn("flex items-center gap-3.5", className)}>
      <button className={cn(action, "text-ink")} onClick={handleView} disabled={busy !== null}>
        {busy === "view" ? "…" : "LIHAT"}
      </button>
      <button className={cn(action, "text-brand")} onClick={handleDownload} disabled={busy !== null}>
        {busy === "pdf" ? "…" : "PDF ↓"}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger className="text-[14px] leading-none text-meta outline-none">
          ⋯
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={() => soon("Edit")}>Edit</DropdownMenuItem>
          <DropdownMenuItem onClick={() => soon("Duplikat")}>Duplikat</DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => setConfirmOpen(true)}>
            Hapus
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus kwitansi?</DialogTitle>
          </DialogHeader>
          <p className="text-[13px] leading-relaxed text-body">
            Yakin hapus kwitansi{" "}
            <b className="tabnum text-ink">{receipt.receipt_number}</b> (
            {receipt.company_name})? Tindakan ini tidak bisa dibatalkan.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setConfirmOpen(false)}
              className="px-4 py-2 text-[12px] font-bold tracking-[0.08em] text-meta hover:text-ink"
            >
              BATAL
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-brand px-4 py-2 text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-brand-strong disabled:opacity-60"
            >
              {deleting ? "MENGHAPUS…" : "HAPUS"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
