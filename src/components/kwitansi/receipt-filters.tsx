"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  FilterPills,
  FilterReset,
  FilterSearch,
  FilterSelect,
  FilterShell,
  MONTHS,
  useFilterParams,
  useSearchQuery,
} from "@/components/filters/filter-bar";

const STATUSES = ["Lunas", "Pending", "Draft"] as const;

export function ReceiptFilters({
  companies,
  year,
}: {
  companies: { id: string; company_name: string }[];
  year: number;
}) {
  const { sp, setParams, reset } = useFilterParams();
  const [q, setQ] = useSearchQuery(setParams, sp.get("q") ?? "");

  const companyId = sp.get("companyId") ?? "";
  const status = sp.get("status") ?? "";
  const month = sp.get("month") ?? "";

  const companyLabel =
    companies.find((c) => c.id === companyId)?.company_name ?? "Semua";
  const periodLabel = month ? `${MONTHS[Number(month) - 1]} ${year}` : "Semua";
  const dirty = !!(q || companyId || status || month);

  return (
    <FilterShell>
      <FilterSearch
        value={q}
        onChange={setQ}
        placeholder="Cari nomor, perusahaan, atau keperluan…"
      />

      <FilterPills>
        <FilterSelect
          label="PT"
          value={companyLabel}
          active={!!companyId}
          width="w-60"
        >
          <DropdownMenuItem onClick={() => setParams((p) => p.delete("companyId"))}>
            Semua PT
          </DropdownMenuItem>
          {companies.map((c) => (
            <DropdownMenuItem
              key={c.id}
              onClick={() => setParams((p) => p.set("companyId", c.id))}
            >
              {c.company_name}
            </DropdownMenuItem>
          ))}
        </FilterSelect>

        <FilterSelect label="Status" value={status || "Semua"} active={!!status}>
          <DropdownMenuItem onClick={() => setParams((p) => p.delete("status"))}>
            Semua Status
          </DropdownMenuItem>
          {STATUSES.map((s) => (
            <DropdownMenuItem
              key={s}
              onClick={() => setParams((p) => p.set("status", s))}
            >
              {s}
            </DropdownMenuItem>
          ))}
        </FilterSelect>

        <FilterSelect label="Periode" value={periodLabel} active={!!month} width="w-48">
          <DropdownMenuItem
            onClick={() =>
              setParams((p) => {
                p.delete("month");
                p.delete("year");
              })
            }
          >
            Semua Periode
          </DropdownMenuItem>
          {MONTHS.map((m, i) => (
            <DropdownMenuItem
              key={m}
              onClick={() =>
                setParams((p) => {
                  p.set("month", String(i + 1));
                  p.set("year", String(year));
                })
              }
            >
              {m} {year}
            </DropdownMenuItem>
          ))}
        </FilterSelect>

        <FilterReset
          show={dirty}
          onClick={() => {
            setQ("");
            reset();
          }}
        />
      </FilterPills>
    </FilterShell>
  );
}
