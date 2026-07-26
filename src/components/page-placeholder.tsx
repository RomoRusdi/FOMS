export function PagePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center px-6 text-center">
      <div className="eyebrow text-[11px] tracking-[0.2em] text-brand">
        SEGERA HADIR
      </div>
      <div className="mt-3 text-[30px] font-extrabold tracking-[-0.03em] text-ink md:text-[38px]">
        {title}
      </div>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-body">
        {description}
      </p>
    </div>
  );
}
