"use client";

import { useRouter } from "next/navigation";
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

/** Amber avatar disc + account menu. Used in the sidebar and the mobile header. */
export function UserMenu({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
}) {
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
        style={{ width: size, height: size }}
        className={cn(
          "flex flex-none items-center justify-center rounded-full bg-brand text-[12.5px] font-bold text-white outline-none",
          className,
        )}
      >
        {initials}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-1.5 py-1">
          <div className="text-[13.5px] font-bold text-ink">{userName}</div>
          <div className="text-[11.5px] text-meta">{userRole}</div>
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
