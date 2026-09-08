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
const TYPES = [
  { value: "Receiving", label: "Receiving" },
  { value: "Delivery", label: "Delivery" },
  { value: "Both", label: "Keduanya" },
] as const;

export function RdFilters({ year }: { year: number }) {
  const { sp, setParams, reset } = useFilterParams();
  const [q, setQ] = useSearchQuery(setParams, sp.get("q") ?? "");

  const formType = sp.get("formType") ?? "";
  const status = sp.get("status") ?? "";
  const month = sp.get("month") ?? "";

  const typeLabel = TYPES.find((t) => t.value === formType)?.label ?? "Semua";
  const periodLabel = month ? `${MONTHS[Number(month) - 1]} ${year}` : "Semua";
  const dirty = !!(q || formType || status || month);

  return (
    <FilterShell>
      <FilterSearch
        value={q}
        onChange={setQ}
        placeholder="Cari nomor form atau nama cargo owner…"
      />

      <FilterPills>
        <FilterSelect label="Jenis" value={typeLabel} active={!!formType}>
          <DropdownMenuItem onClick={() => setParams((p) => p.delete("formType"))}>
            Semua Jenis
          </DropdownMenuItem>
          {TYPES.map((t) => (
            <DropdownMenuItem
              key={t.value}
              onClick={() => setParams((p) => p.set("formType", t.value))}
            >
              {t.label}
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
