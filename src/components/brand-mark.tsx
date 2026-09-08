import { cn } from "@/lib/utils";

/** The "K" logo tile (placeholder for the PT Kecap logo). */
export function BrandMark({
  size = 40,
  radius = 11,
  className,
  variant = "brand",
}: {
  size?: number;
  radius?: number;
  className?: string;
  /** brand = amber tile (sidebar, login); ink = slate tile; paper = white tile. */
  variant?: "brand" | "ink" | "paper";
}) {
  const styles =
    variant === "paper"
      ? "bg-white text-ink"
      : variant === "ink"
        ? "bg-ink text-white"
        : "bg-brand text-white";
  return (
    <div
      className={cn(
        "flex flex-none items-center justify-center font-bold",
        styles,
        className,
      )}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        fontSize: Math.round(size * 0.43),
      }}
    >
      K
    </div>
  );
}
