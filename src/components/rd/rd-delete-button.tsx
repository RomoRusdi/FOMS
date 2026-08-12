"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteRdForm } from "@/app/(app)/rd/actions";
import { cn } from "@/lib/utils";

export function RdDeleteButton({
  id,
  number,
  className,
}: {
  id: string;
  number: string;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, startDelete] = useTransition();

  function del() {
    startDelete(async () => {
      const res = await deleteRdForm(id);
      if (!res.ok) {
        toast.error("Gagal menghapus", { description: res.error });
        return;
      }
      toast.success("Form dihapus", {
        description: res.demo ? "Mode demo — tidak tersimpan." : number,
      });
      setOpen(false);
      router.push("/rd");
      router.refresh();
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "text-[12px] font-bold tracking-[0.1em] text-meta hover:text-brand",
          className,
        )}
      >
        HAPUS
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus form R/D?</DialogTitle>
          </DialogHeader>
          <p className="text-[13px] leading-relaxed text-body">
            Yakin hapus form <b className="tabnum text-ink">{number}</b>? Semua
            baris ikut terhapus dan tindakan ini tidak bisa dibatalkan.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-[12px] font-bold tracking-[0.08em] text-meta hover:text-ink"
            >
              BATAL
            </button>
            <button
              onClick={del}
              disabled={deleting}
              className="bg-brand px-4 py-2 text-[12px] font-bold tracking-[0.08em] text-on-ink hover:bg-brand-strong disabled:opacity-60"
            >
              {deleting ? "MENGHAPUS…" : "HAPUS"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
