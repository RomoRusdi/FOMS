"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Database,
  FileText,
  House,
  ReceiptText,
  SlidersHorizontal,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserMenu } from "./user-menu";

const NAV: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Beranda", href: "/dashboard", icon: House },
  { label: "Kwitansi", href: "/kwitansi", icon: ReceiptText },
  { label: "R/D", href: "/rd", icon: Truck },
  { label: "Laporan", href: "/laporan", icon: FileText },
  { label: "Master", href: "/master", icon: Database },
];

function NavItem({
  label,
  href,
  icon: Icon,
  active,
}: {
  label: string;
  href: string;
  icon: LucideIcon;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex w-[58px] flex-col items-center gap-1.5 rounded-[10px] py-2.5 transition-colors",
        active
          ? "bg-white/[0.13] text-white"
          : "text-[#9aa4b2] hover:bg-white/[0.06] hover:text-white",
      )}
    >
      <Icon className="size-[21px]" strokeWidth={1.9} />
      <span
        className={cn(
          "text-[9.5px] leading-none",
          active ? "font-bold tracking-[0.03em]" : "font-semibold",
        )}
      >
        {label}
      </span>
    </Link>
  );
}

/** Desktop icon rail (78px): brand mark, section nav, settings + account. */
export function Sidebar() {
  const pathname = usePathname();
  const active = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="hidden w-[78px] flex-none flex-col items-center gap-2 bg-ink pb-6 pt-5 md:flex">
      <Link
        href="/dashboard"
        aria-label="FOMS · Beranda"
        className="mb-4 flex size-10 items-center justify-center rounded-[11px] bg-brand text-[17px] font-bold text-white"
      >
        K
      </Link>

      {NAV.map((n) => (
        <NavItem key={n.href} {...n} active={active(n.href)} />
      ))}

      <div className="mt-auto flex flex-col items-center gap-3.5">
        <Link
          href="/pengaturan"
          aria-label="Pengaturan"
          className={cn(
            "flex size-9 items-center justify-center rounded-[10px] transition-colors",
            active("/pengaturan")
              ? "bg-white/[0.13] text-white"
              : "text-[#9aa4b2] hover:bg-white/[0.06] hover:text-white",
          )}
        >
          <SlidersHorizontal className="size-[21px]" strokeWidth={1.9} />
        </Link>
        <UserMenu />
      </div>
    </aside>
  );
}
