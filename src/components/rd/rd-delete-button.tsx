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
import { deleteRdForm } from "@/app/(app)/rd/actions";
import { cn } from "@/lib/utils";

export function RdDeleteButton({
  id,
  number,
  size = "sm",
  className,
}: {
  id: string;
  number: string;
  size?: "sm" | "md";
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
            <DialogTitle>Hapus form R/D?</DialogTitle>
          </DialogHeader>
          <p className="text-[13px] leading-relaxed text-body">
            Yakin hapus form <b className="tabnum text-ink">{number}</b>? Semua
            baris ikut terhapus dan tindakan ini tidak bisa dibatalkan.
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
