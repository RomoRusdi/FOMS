"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MasterActionResult } from "./actions";

export interface MasterItem {
  id: string;
  primary: string;
  secondary?: string;
}
export interface FieldDef {
  key: string;
  label: string;
  placeholder?: string;
}

const uInput = "field";

export function MasterManager({
  title,
  count,
  addLabel,
  items,
  fields,
  emptyText,
  onCreate,
  onDelete,
}: {
  title: string;
  count: number;
  addLabel: string;
  items: MasterItem[];
  fields: FieldDef[];
  emptyText: string;
  onCreate: (data: Record<string, string>) => Promise<MasterActionResult>;
  onDelete: (id: string) => Promise<MasterActionResult>;
}) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<MasterItem | null>(null);
  const [pending, startTransition] = useTransition();

  const note = (r: MasterActionResult) =>
    r.ok && r.demo ? "Mode demo — tidak tersimpan." : undefined;

  function submitAdd() {
    startTransition(async () => {
      const res = await onCreate(form);
      if (!res.ok) {
        toast.error("Gagal menambah", { description: res.error });
        return;
      }
      toast.success("Berhasil ditambah", { description: note(res) });
      setAddOpen(false);
      setForm({});
      router.refresh();
    });
  }

  function confirmDelete() {
    const target = deleteTarget;
    if (!target) return;
    startTransition(async () => {
      const res = await onDelete(target.id);
      if (!res.ok) {
        toast.error("Gagal menghapus", { description: res.error });
        return;
      }
      toast.success("Berhasil dihapus", { description: note(res) });
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-divider px-4 py-3.5 md:px-[22px] md:py-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-[15.5px] font-bold tracking-[-0.01em] text-ink md:text-[16px]">
            {title}
          </h2>
          <span className="eyebrow text-[11px] tracking-[0.08em] md:text-[12.5px]">
            {count}
          </span>
        </div>
        <button
          onClick={() => {
            setForm({});
            setAddOpen(true);
          }}
          className="btn btn-sm btn-outline"
        >
          <Plus className="size-3.5" strokeWidth={2.4} />
          {addLabel}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="px-4 py-10 text-center text-[13px] text-meta">
          {emptyText}
        </div>
      ) : (
        items.map((it) => (
          <div
            key={it.id}
            className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 last:border-b-0 md:px-[22px]"
          >
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-semibold text-ink">
                {it.primary}
              </div>
              {it.secondary && (
                <div className="mt-0.5 truncate text-[12.5px] text-meta">
                  {it.secondary}
                </div>
              )}
            </div>
            <button
              onClick={() => setDeleteTarget(it)}
              aria-label={`Hapus ${it.primary}`}
              className="flex size-8 flex-none items-center justify-center rounded-md text-meta transition-colors hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="size-4" strokeWidth={2.2} />
            </button>
          </div>
        ))
      )}

      {/* Add dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{addLabel}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            {fields.map((f) => (
              <div key={f.key} className="flex flex-col gap-1.5">
                <div className="eyebrow text-[11px] tracking-[0.09em] text-faint">
                  {f.label}
                </div>
                <input
                  value={form[f.key] ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [f.key]: e.target.value }))
                  }
                  placeholder={f.placeholder}
                  className={uInput}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setAddOpen(false)} className="btn btn-outline">
              Batal
            </button>
            <button
              onClick={submitAdd}
              disabled={pending}
              className="btn btn-primary"
            >
              {pending ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus data?</DialogTitle>
          </DialogHeader>
          <p className="text-[13px] leading-relaxed text-body">
            Yakin hapus <b className="text-ink">{deleteTarget?.primary}</b>?
            Kwitansi yang memakainya tidak ikut terhapus.
          </p>
          <div className="flex justify-end gap-2.5">
            <button
              onClick={() => setDeleteTarget(null)}
              className="btn btn-outline"
            >
              Batal
            </button>
            <button
              onClick={confirmDelete}
              disabled={pending}
              className="btn btn-destructive"
            >
              {pending ? "Menghapus…" : "Hapus"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
