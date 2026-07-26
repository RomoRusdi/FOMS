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

const uInput =
  "w-full border-b border-faint bg-transparent pb-2 text-[15px] text-ink outline-none focus:border-b-2 focus:border-brand placeholder:text-meta";

export function MasterManager({
  title,
  addLabel,
  items,
  fields,
  emptyText,
  onCreate,
  onDelete,
}: {
  title: string;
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
    <div>
      <div className="mb-1 flex items-center justify-between border-b-2 border-ink pb-3">
        <h2 className="text-[17px] font-extrabold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        <button
          onClick={() => {
            setForm({});
            setAddOpen(true);
          }}
          className="text-[11.5px] font-bold tracking-[0.12em] text-brand"
        >
          + {addLabel.toUpperCase()}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-[13px] text-meta">{emptyText}</div>
      ) : (
        items.map((it) => (
          <div
            key={it.id}
            className="flex items-center justify-between gap-3 border-b border-rule py-3.5"
          >
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-bold text-ink">
                {it.primary}
              </div>
              {it.secondary && (
                <div className="mt-0.5 truncate text-[11.5px] tracking-[0.04em] text-meta">
                  {it.secondary}
                </div>
              )}
            </div>
            <button
              onClick={() => setDeleteTarget(it)}
              className="flex-none text-[10.5px] font-bold tracking-[0.1em] text-brand"
            >
              HAPUS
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
                <div className="eyebrow text-[10.5px] tracking-[0.14em]">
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
          <div className="flex justify-end gap-4">
            <button
              onClick={() => setAddOpen(false)}
              className="px-2 py-2 text-[12px] font-bold tracking-[0.08em] text-meta hover:text-ink"
            >
              BATAL
            </button>
            <button
              onClick={submitAdd}
              disabled={pending}
              className="bg-ink px-5 py-2.5 text-[12px] font-bold tracking-[0.08em] text-on-ink disabled:opacity-60"
            >
              {pending ? "MENYIMPAN…" : "SIMPAN"}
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
          <div className="flex justify-end gap-4">
            <button
              onClick={() => setDeleteTarget(null)}
              className="px-2 py-2 text-[12px] font-bold tracking-[0.08em] text-meta hover:text-ink"
            >
              BATAL
            </button>
            <button
              onClick={confirmDelete}
              disabled={pending}
              className="bg-brand px-5 py-2.5 text-[12px] font-bold tracking-[0.08em] text-on-ink disabled:opacity-60"
            >
              {pending ? "MENGHAPUS…" : "HAPUS"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
