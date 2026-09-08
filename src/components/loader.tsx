import { cn } from "@/lib/utils";

/** Floating "folder" loader (adapted from Uiverse.io by TheAbieza),
 *  recolored to the Terpandu slate + amber theme. */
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
        <div className="h-3 w-[60px] rounded-t-[4px] bg-brand" />
        <div className="h-[70px] w-[100px] rounded-b-[6px] rounded-tr-[6px] bg-surface-2 shadow-[5px_5px_0_0_#0f172a]" />
      </div>
      {label && (
        <div className="mt-5 text-center text-[12px] font-semibold text-meta">
          {label}
        </div>
      )}
    </div>
  );
}
