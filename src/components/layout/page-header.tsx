import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserMenu } from "./user-menu";

/**
 * White page header (Terpandu): optional back link, title + status chip,
 * one line of context, and page actions. Actions sit to the right on desktop
 * and reflow into a full-width row under the title on mobile.
 */
export function PageHeader({
  title,
  subtitle,
  badge,
  back,
  actions,
  desktopActionsOnly,
  className,
}: {
  title: string;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  /** Screens with their own sticky mobile action bar hide the header actions. */
  desktopActionsOnly?: boolean;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-20 border-b border-line bg-surface px-5 py-3.5 md:px-8 md:py-[18px]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1">
          {back && (
            <Link
              href={back.href}
              className="mb-1 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-meta transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-3.5" strokeWidth={2.4} />
              {back.label}
            </Link>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="truncate text-[20px] font-bold tracking-[-0.02em] text-ink md:text-[22px]">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <div className="mt-1 text-[13px] text-meta md:text-[13.5px]">
              {subtitle}
            </div>
          )}
        </div>

        <UserMenu className="md:hidden" />

        {actions && (
          <div
            className={cn(
              // Mobile: full-width row that wraps (two buttons per line) so a
              // header with 3–4 actions never overflows. Desktop: inline row.
              "w-full flex-wrap items-center gap-2 [&>*]:min-w-[120px] [&>*]:flex-1",
              "md:w-auto md:flex-nowrap md:gap-2.5 md:[&>*]:min-w-0 md:[&>*]:flex-none",
              desktopActionsOnly ? "hidden md:flex" : "flex",
            )}
          >
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
