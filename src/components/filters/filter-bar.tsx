"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** Reads/writes the list filters that live in the query string. */
export function useFilterParams() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [, startTransition] = useTransition();

  function setParams(mutate: (p: URLSearchParams) => void) {
    const params = new URLSearchParams(sp.toString());
    mutate(params);
    params.delete("page"); // any filter change returns to page 1
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname));
  }

  const reset = () => startTransition(() => router.replace(pathname));

  return { sp, setParams, reset };
}

/** Search box state, pushed to `?q=` 400 ms after typing stops. */
export function useSearchQuery(
  setParams: (mutate: (p: URLSearchParams) => void) => void,
  initial: string,
) {
  const [q, setQ] = useState(initial);
  const first = useRef(true);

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

  return [q, setQ] as const;
}

/** White toolbar card holding the search box, filter pills and reset. */
export function FilterShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="card flex flex-col gap-3 p-3.5 md:flex-row md:items-center md:gap-3 md:px-[18px]">
      {children}
    </div>
  );
}

export function FilterSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="field field-search flex h-10 min-h-10 items-center gap-2.5 py-0 md:min-w-0 md:flex-1">
      <Search className="size-[15px] flex-none text-faint" strokeWidth={2.1} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-faint"
      />
    </div>
  );
}

/** Horizontally scrollable pill row on mobile, inline row on desktop. */
export function FilterPills({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 md:mx-0 md:overflow-visible md:px-0 md:pb-0">
      {children}
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  active,
  width = "w-44",
  children,
}: {
  label: string;
  value: string;
  active?: boolean;
  width?: string;
  children: React.ReactNode;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn("pill flex-none outline-none", active && "pill-active")}
      >
        <span className={cn(!active && "text-meta")}>{label}:</span>
        {value}
        <ChevronDown className="size-3.5 opacity-70" strokeWidth={2.2} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className={cn("max-h-72 overflow-y-auto", width)}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function FilterReset({
  show,
  onClick,
}: {
  show: boolean;
  onClick: () => void;
}) {
  if (!show) return null;
  return (
    <button
      onClick={onClick}
      className="flex-none px-1 text-[13.5px] font-bold text-meta transition-colors hover:text-ink"
    >
      Reset
    </button>
  );
}
