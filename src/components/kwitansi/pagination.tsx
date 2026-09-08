import Link from "next/link";
import { cn } from "@/lib/utils";

function hrefFor(basePath: string, base: Record<string, string>, page: number) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(base)) if (v) params.set(k, v);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

const step =
  "inline-flex h-[34px] items-center rounded-[7px] border px-3 text-[13px] font-semibold transition-colors";

export function Pagination({
  page,
  pageSize,
  total,
  params,
  basePath = "/kwitansi",
  noun = "data",
}: {
  page: number;
  pageSize: number;
  total: number;
  params: Record<string, string>;
  basePath?: string;
  /** Label after the count, e.g. "form" → "1–3 dari 3 form". */
  noun?: string;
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
    <div className="flex flex-wrap items-center gap-3 py-1 text-[13px]">
      <div className="tabnum text-meta">
        Menampilkan {from}–{to} dari {total} {noun}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Link
          href={hrefFor(basePath, params, Math.max(1, page - 1))}
          aria-disabled={page <= 1}
          className={cn(
            step,
            page <= 1
              ? "pointer-events-none border-line bg-surface text-faint"
              : "border-control bg-surface text-ink hover:bg-shell",
          )}
        >
          Sebelumnya
        </Link>
        <div className="hidden items-center gap-1.5 sm:flex">
          {pages.map((p) => (
            <Link
              key={p}
              href={hrefFor(basePath, params, p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                "inline-flex size-[34px] items-center justify-center rounded-[7px] border text-[13px] font-bold tabnum transition-colors",
                p === page
                  ? "border-ink bg-ink text-on-ink"
                  : "border-line bg-surface text-meta hover:bg-shell hover:text-ink",
              )}
            >
              {p}
            </Link>
          ))}
        </div>
        <Link
          href={hrefFor(basePath, params, Math.min(totalPages, page + 1))}
          aria-disabled={page >= totalPages}
          className={cn(
            step,
            page >= totalPages
              ? "pointer-events-none border-line bg-surface text-faint"
              : "border-control bg-surface text-ink hover:bg-shell",
          )}
        >
          Berikutnya
        </Link>
      </div>
    </div>
  );
}
