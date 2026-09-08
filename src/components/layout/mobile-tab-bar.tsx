"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "RINGKAS", href: "/dashboard" },
  { label: "KWITANSI", href: "/kwitansi" },
  { label: "R/D", href: "/rd" },
  { label: "LAPORAN", href: "/laporan" },
];

function Tab({ label, href, active }: { label: string; href: string; active: boolean }) {
  return (
    <Link href={href} className="flex flex-1 flex-col items-center gap-1.5">
      <div
        className={cn("h-0.5 w-[18px]", active ? "bg-brand" : "bg-transparent")}
      />
      <span
        className={cn(
          "text-[9.5px] font-bold tracking-[0.1em]",
          active ? "text-on-ink" : "text-faint",
        )}
      >
        {label}
      </span>
    </Link>
  );
}

/** Editorial bottom tab bar (mobile only): ink bar, 4 tabs + centered FAB. */
export function MobileTabBar() {
  const pathname = usePathname();
  const active = (h: string) => pathname === h || pathname.startsWith(h + "/");

  // FAB is contextual to the active section.
  const fab = active("/rd")
    ? { href: "/rd/baru", label: "Buat form R/D" }
    : active("/laporan")
      ? { href: "/laporan/baru", label: "Buat laporan biaya" }
      : { href: "/kwitansi/baru", label: "Buat kwitansi" };

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center bg-ink px-5 pb-6 pt-3 md:hidden">
      <Tab {...TABS[0]} active={active(TABS[0].href)} />
      <Tab {...TABS[1]} active={active(TABS[1].href)} />
      <Link
        href={fab.href}
        aria-label={fab.label}
        className="-mt-4 flex size-11 flex-none items-center justify-center rounded-xl bg-brand text-2xl font-light text-white"
      >
        +
      </Link>
      <Tab {...TABS[2]} active={active(TABS[2].href)} />
      <Tab {...TABS[3]} active={active(TABS[3].href)} />
    </nav>
  );
}
