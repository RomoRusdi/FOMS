import { cn } from "@/lib/utils";

/** Floating "folder" loader (adapted from Uiverse.io by TheAbieza),
 *  recolored to the editorial paper/ink + vermillion theme. */
export function Loader({
  label = "Memuat…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex w-fit flex-col items-center", className)}>
      <div className="animate-folder-float mx-auto w-min">
        <div className="h-3 w-[60px] bg-brand" />
        <div className="h-[70px] w-[100px] bg-[#e5ded1] shadow-[5px_5px_0_0_#1a1a1a]" />
      </div>
      {label && (
        <div className="mt-4 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-meta">
          {label}
        </div>
      )}
    </div>
  );
}
