"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useAppChrome } from "./app-chrome";

const NAV = [
  { label: "DASHBOARD", href: "/dashboard" },
  { label: "KWITANSI", href: "/kwitansi" },
  { label: "R/D", href: "/rd" },
  { label: "LAPORAN", href: "/laporan" },
  { label: "MASTER", href: "/master" },
];

function UserMenu() {
  const router = useRouter();
  const { authEnabled, userName, userRole } = useAppChrome();
  const initials = userName
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function logout() {
    if (authEnabled) await createClient().auth.signOut();
    router.push("/login");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Menu pengguna"
        className="flex size-[34px] flex-none items-center justify-center bg-ink text-[11px] font-extrabold text-on-ink outline-none"
      >
        {initials}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <div className="px-1.5 py-1">
          <div className="text-[13px] font-bold text-ink">{userName}</div>
          <div className="text-[11px] text-meta">{userRole}</div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="md:hidden" onClick={() => router.push("/master")}>
          Master Data
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/pengaturan")}>
          Pengaturan
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={logout}>
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Editorial masthead: eyebrow + big title on the left; text-nav + page actions
 * + user menu on the right (desktop). On mobile the nav lives in the bottom bar.
 */
export function Masthead({
  eyebrow,
  title,
  actions,
}: {
  eyebrow: string;
  title: string;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b-2 border-ink bg-paper px-5 pb-3 pt-4 md:px-[34px] md:pb-4 md:pt-[22px]">
      <div className="min-w-0">
        <div className="eyebrow text-[10px] tracking-[0.22em] md:text-[11px]">
          {eyebrow}
        </div>
        <h1 className="mt-1.5 truncate text-[26px] font-extrabold leading-none tracking-[-0.04em] text-ink md:text-[38px]">
          {title}
        </h1>
      </div>

      <div className="flex items-end gap-5 md:gap-[26px]">
        <nav className="hidden items-end gap-[22px] pb-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "text-[12px] font-bold tracking-[0.1em] transition-colors",
                isActive(n.href) ? "mark text-ink" : "text-meta hover:text-ink",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        {actions && <div className="hidden items-center gap-4 md:flex">{actions}</div>}
        <UserMenu />
      </div>
    </header>
  );
}
