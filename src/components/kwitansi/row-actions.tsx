"use client";

import { useEffect, useState, useTransition } from "react";
import { Download, MoreHorizontal } from "lucide-react";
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

const action = "btn btn-sm btn-outline";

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
    <div className={cn("flex items-center gap-2", className)}>
      <button className={action} onClick={handleView} disabled={busy !== null}>
        {busy === "view" ? "…" : "Lihat"}
      </button>
      <button className={action} onClick={handleDownload} disabled={busy !== null}>
        <Download className="size-3.5" strokeWidth={2.2} />
        {busy === "pdf" ? "…" : "PDF"}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Aksi lain"
          className="btn btn-sm btn-outline w-9 px-0 outline-none"
        >
          <MoreHorizontal className="size-4" strokeWidth={2.2} />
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
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setConfirmOpen(false)} className="btn btn-outline">
              Batal
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="btn btn-destructive"
            >
              {deleting ? "Menghapus…" : "Hapus"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
