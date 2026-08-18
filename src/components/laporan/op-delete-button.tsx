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
import { deleteOpReport } from "@/app/(app)/laporan/actions";
import { cn } from "@/lib/utils";

export function OpDeleteButton({
  id,
  label,
  className,
}: {
  id: string;
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, startDelete] = useTransition();

  function del() {
    startDelete(async () => {
      const res = await deleteOpReport(id);
      if (!res.ok) {
        toast.error("Gagal menghapus", { description: res.error });
        return;
      }
      toast.success("Laporan dihapus", {
        description: res.demo ? "Mode demo — tidak tersimpan." : label,
      });
      setOpen(false);
      router.push("/laporan");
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
            <DialogTitle>Hapus laporan?</DialogTitle>
          </DialogHeader>
          <p className="text-[13px] leading-relaxed text-body">
            Yakin hapus <b className="text-ink">{label}</b>? Semua seksi & item
            ikut terhapus dan tidak bisa dibatalkan.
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
