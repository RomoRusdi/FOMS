export function PagePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[55vh] items-center justify-center px-6 py-10">
      <div className="card flex max-w-md flex-col items-center px-6 py-12 text-center">
        <span className="chip chip-amber">Segera hadir</span>
        <div className="mt-4 text-[24px] font-bold tracking-[-0.025em] text-ink md:text-[28px]">
          {title}
        </div>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-meta">
          {description}
        </p>
      </div>
    </div>
  );
}
