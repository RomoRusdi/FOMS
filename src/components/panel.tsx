import { cn } from "@/lib/utils";

/** White card with a titled header rule — the workhorse container of the app. */
export function Panel({
  title,
  meta,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  /** Small uppercase context beside the title. */
  meta?: React.ReactNode;
  /** Right-aligned link or button in the header. */
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("card flex min-w-0 flex-col overflow-hidden", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-divider px-4 py-3.5 md:px-[22px] md:py-4">
        <div className="flex min-w-0 items-baseline gap-3">
          <h2 className="truncate text-[15.5px] font-bold tracking-[-0.01em] text-ink md:text-[16px]">
            {title}
          </h2>
          {meta && (
            <span className="eyebrow flex-none text-[11px] tracking-[0.08em] md:text-[12.5px]">
              {meta}
            </span>
          )}
        </div>
        {action}
      </div>
      <div className={cn("p-4 md:p-[22px]", bodyClassName)}>{children}</div>
    </section>
  );
}
