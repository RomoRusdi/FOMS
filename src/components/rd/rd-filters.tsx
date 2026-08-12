"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const STATUSES = ["Draft", "Final"] as const;
const TYPES = [
  { value: "Receiving", label: "Receiving" },
  { value: "Delivery", label: "Delivery" },
  { value: "Both", label: "Keduanya" },
] as const;

export function RdFilters({ year }: { year: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [, startTransition] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const first = useRef(true);

  const formType = sp.get("formType") ?? "";
  const status = sp.get("status") ?? "";
  const month = sp.get("month") ?? "";

  function setParams(mutate: (p: URLSearchParams) => void) {
    const params = new URLSearchParams(sp.toString());
    mutate(params);
    params.delete("page");
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname));
  }

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      setParams((p) => (q.trim() ? p.set("q", q.trim()) : p.delete("q")));
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const typeLabel =
    TYPES.find((t) => t.value === formType)?.label ?? "Semua";
  const periodLabel = month ? `${MONTHS[Number(month) - 1]} ${year}` : "Semua";

  const col = "border-r border-rule px-5 py-4 md:px-6";
  const eyebrow = "eyebrow text-[10.5px] tracking-[0.16em]";
  const val = "text-[13.5px] font-bold text-ink";

  return (
    <>
      {/* Desktop: filter columns */}
      <div className="hidden border-b border-rule md:flex">
        <div className={cn(col, "flex flex-1 items-center gap-2.5")}>
          <span className="text-[15px] font-bold text-meta">/</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nomor, pihak, atau catatan…"
            className="w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-meta"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className={cn(col, "flex items-baseline gap-2 outline-none")}>
            <span className={eyebrow}>JENIS</span>
            <span className={val}>{typeLabel} ⌄</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuItem onClick={() => setParams((p) => p.delete("formType"))}>
              Semua Jenis
            </DropdownMenuItem>
            {TYPES.map((t) => (
              <DropdownMenuItem key={t.value} onClick={() => setParams((p) => p.set("formType", t.value))}>
                {t.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger className={cn(col, "flex items-baseline gap-2 outline-none")}>
            <span className={eyebrow}>STATUS</span>
            <span className={val}>{status || "Semua"} ⌄</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuItem onClick={() => setParams((p) => p.delete("status"))}>
              Semua Status
            </DropdownMenuItem>
            {STATUSES.map((s) => (
              <DropdownMenuItem key={s} onClick={() => setParams((p) => p.set("status", s))}>
                {s}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger className={cn(col, "flex items-baseline gap-2 outline-none")}>
            <span className={eyebrow}>PERIODE</span>
            <span className={val}>{periodLabel} ⌄</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-72 w-48 overflow-y-auto">
            <DropdownMenuItem
              onClick={() => setParams((p) => {
                p.delete("month");
                p.delete("year");
              })}
            >
              Semua Periode
            </DropdownMenuItem>
            {MONTHS.map((m, i) => (
              <DropdownMenuItem
                key={m}
                onClick={() => setParams((p) => {
                  p.set("month", String(i + 1));
                  p.set("year", String(year));
                })}
              >
                {m} {year}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          onClick={() => toast.info("Export", { description: "Export Excel/PDF aktif setelah backend disambungkan." })}
          className="px-5 py-4 text-[11.5px] font-bold tracking-[0.12em] text-brand md:px-8"
        >
          EXPORT ↓
        </button>
      </div>

      {/* Mobile: search + status tabs */}
      <div className="md:hidden">
        <div className="flex items-center gap-2.5 border-b border-rule px-5 py-3.5">
          <span className="text-[14px] font-bold text-meta">/</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nomor atau pihak…"
            className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-meta"
          />
        </div>
        <div className="flex border-b border-rule">
          {(["", ...STATUSES] as const).map((s, i) => (
            <button
              key={s || "all"}
              onClick={() => setParams((p) => (s ? p.set("status", s) : p.delete("status")))}
              className={cn(
                "flex-1 py-3 text-center text-[11.5px] font-bold tracking-[0.06em]",
                i > 0 && "border-l border-rule",
                (status || "") === s ? "mark text-ink" : "text-meta",
              )}
            >
              {s ? s.toUpperCase() : "SEMUA"}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
