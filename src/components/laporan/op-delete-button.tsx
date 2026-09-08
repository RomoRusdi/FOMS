"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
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
  size = "sm",
  className,
}: {
  id: string;
  label: string;
  size?: "sm" | "md";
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
          "btn btn-outline text-meta hover:text-ink",
          size === "sm" && "btn-sm",
          className,
        )}
      >
        <Trash2 className="size-3.5" strokeWidth={2.2} />
        Hapus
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
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setOpen(false)} className="btn btn-outline">
              Batal
            </button>
            <button onClick={del} disabled={deleting} className="btn btn-destructive">
              {deleting ? "Menghapus…" : "Hapus"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
