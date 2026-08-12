import Link from "next/link";
import { cn } from "@/lib/utils";

function hrefFor(basePath: string, base: Record<string, string>, page: number) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(base)) if (v) params.set(k, v);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function Pagination({
  page,
  pageSize,
  total,
  params,
  basePath = "/kwitansi",
}: {
  page: number;
  pageSize: number;
  total: number;
  params: Record<string, string>;
  basePath?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  const window = 2;
  const start = Math.max(1, page - window);
  const end = Math.min(totalPages, page + window);
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex items-center justify-between gap-4 py-5 text-[13px]">
      <div className="tabnum tracking-[0.02em] text-meta">
        Menampilkan {from}–{to} dari {total}
      </div>
      <div className="flex items-baseline gap-4 font-bold">
        <Link
          href={hrefFor(basePath, params, Math.max(1, page - 1))}
          aria-disabled={page <= 1}
          className={cn(
            "text-[12px] tracking-[0.1em]",
            page <= 1 ? "pointer-events-none text-faint" : "text-ink",
          )}
        >
          ‹ SEBELUMNYA
        </Link>
        {pages.map((p) => (
          <Link
            key={p}
            href={hrefFor(basePath, params, p)}
            className={cn(
              "tabnum text-[13px]",
              p === page ? "mark text-ink" : "text-meta",
            )}
          >
            {p}
          </Link>
        ))}
        <Link
          href={hrefFor(basePath, params, Math.min(totalPages, page + 1))}
          aria-disabled={page >= totalPages}
          className={cn(
            "text-[12px] tracking-[0.1em]",
            page >= totalPages ? "pointer-events-none text-faint" : "text-ink",
          )}
        >
          BERIKUTNYA ›
        </Link>
      </div>
    </div>
  );
}
