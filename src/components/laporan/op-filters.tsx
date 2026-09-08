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

const STATUSES = ["Draft", "Final"] as const;

export function OpFilters({ year }: { year: number }) {
  const { sp, setParams, reset } = useFilterParams();
  const [q, setQ] = useSearchQuery(setParams, sp.get("q") ?? "");

  const status = sp.get("status") ?? "";
  const month = sp.get("month") ?? "";

  const periodLabel = month ? `${MONTHS[Number(month) - 1]} ${year}` : "Semua";
  const dirty = !!(q || status || month);

  return (
    <FilterShell>
      <FilterSearch
        value={q}
        onChange={setQ}
        placeholder="Cari periode, perusahaan, atau item…"
      />

      <FilterPills>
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
