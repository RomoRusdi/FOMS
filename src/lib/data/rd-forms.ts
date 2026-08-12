import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { MOCK_RD_FORMS } from "@/lib/mock";
import { DEFAULT_RD_PATTERN, formatRdNumber } from "@/lib/rd-number";
import type { RdForm, RdFormLine, RdFormType, RdStatus } from "@/lib/types";

export interface RdFormFilters {
  q?: string;
  formType?: RdFormType;
  status?: RdStatus;
  month?: number; // 1-12
  year?: number;
  page?: number;
  pageSize?: number;
}

export interface RdFormListResult {
  rows: RdForm[];
  total: number;
  page: number;
  pageSize: number;
}

export const DEFAULT_RD_PAGE_SIZE = 10;

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapForm(row: any): RdForm {
  return {
    id: String(row.id),
    form_number: row.form_number,
    form_type: (row.form_type as RdFormType) ?? "Receiving",
    receiving_info_from: row.receiving_info_from ?? "",
    receiving_info_at: row.receiving_info_at ?? null,
    delivery_info_from: row.delivery_info_from ?? "",
    delivery_info_at: row.delivery_info_at ?? null,
    status: (row.status as RdStatus) ?? "Draft",
    notes: row.notes ?? "",
    created_at: row.created_at,
    updated_at: row.updated_at ?? row.created_at,
    line_count: Number(row.line_count) || 0,
    total_qty: Number(row.total_qty) || 0,
    total_std_hours: Number(row.total_std_hours) || 0,
    total_realisation_hours: Number(row.total_realisation_hours) || 0,
    total_variance_hours: Number(row.total_variance_hours) || 0,
    primary_cargo_owner: row.primary_cargo_owner ?? "",
  };
}

function mapLine(row: any): RdFormLine {
  const std = Number(row.std_hours) || 0;
  const real = Number(row.realisation_hours) || 0;
  return {
    id: String(row.id),
    form_id: String(row.form_id),
    section: row.section,
    sort_order: Number(row.sort_order) || 0,
    estimated_commence: row.estimated_commence ?? null,
    actual_commence: row.actual_commence ?? null,
    cargo_owner: row.cargo_owner ?? "",
    party_in_charge: row.party_in_charge ?? "",
    contact_person: row.contact_person ?? "",
    contact_phone: row.contact_phone ?? "",
    contact_email: row.contact_email ?? "",
    qty: Number(row.qty) || 0,
    qty_unit: row.qty_unit ?? "Unit",
    driver_cbu: Number(row.driver_cbu) || 0,
    operator_hh: Number(row.operator_hh) || 0,
    yard_men: Number(row.yard_men) || 0,
    mechanical_equipment: row.mechanical_equipment ?? "",
    std_hours: std,
    realisation_hours: real,
    variance_hours: row.variance_hours != null ? Number(row.variance_hours) : real - std,
    created_at: row.created_at,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Search haystack for the demo `q` filter (form fields + line cargo owners). */
function matchesQuery(form: RdForm, q: string): boolean {
  const hay = [
    form.form_number,
    form.receiving_info_from,
    form.delivery_info_from,
    form.notes,
    ...(form.lines ?? []).flatMap((l) => [l.cargo_owner, l.party_in_charge]),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

export async function getRdForms(
  filters: RdFormFilters = {},
): Promise<RdFormListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_RD_PAGE_SIZE;

  if (!isSupabaseConfigured) {
    let rows = [...MOCK_RD_FORMS];
    if (filters.q) {
      const q = filters.q.toLowerCase();
      rows = rows.filter((r) => matchesQuery(r, q));
    }
    if (filters.formType)
      rows = rows.filter((r) => r.form_type === filters.formType);
    if (filters.status) rows = rows.filter((r) => r.status === filters.status);
    if (filters.year)
      rows = rows.filter(
        (r) => new Date(r.created_at).getFullYear() === filters.year,
      );
    if (filters.month)
      rows = rows.filter(
        (r) => new Date(r.created_at).getMonth() + 1 === filters.month,
      );
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
    const total = rows.length;
    const start = (page - 1) * pageSize;
    // Strip lines from list rows (kept lean, matching the DB view).
    const slice = rows.slice(start, start + pageSize).map((r) => {
      const copy: RdForm = { ...r };
      delete copy.lines;
      return copy;
    });
    return { rows: slice, total, page, pageSize };
  }

  const supabase = await createClient();

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const applyFilters = (query: any) => {
    if (filters.q) {
      const q = filters.q.replace(/[%,]/g, "");
      query = query.or(
        `form_number.ilike.%${q}%,receiving_info_from.ilike.%${q}%,delivery_info_from.ilike.%${q}%,notes.ilike.%${q}%`,
      );
    }
    if (filters.formType) query = query.eq("form_type", filters.formType);
    if (filters.status) query = query.eq("status", filters.status);
    if (filters.year && filters.month) {
      const from = `${filters.year}-${String(filters.month).padStart(2, "0")}-01`;
      const to =
        filters.month === 12
          ? `${filters.year + 1}-01-01`
          : `${filters.year}-${String(filters.month + 1).padStart(2, "0")}-01`;
      query = query.gte("created_at", from).lt("created_at", to);
    } else if (filters.year) {
      query = query
        .gte("created_at", `${filters.year}-01-01`)
        .lt("created_at", `${filters.year + 1}-01-01`);
    }
    return query;
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  const start = (page - 1) * pageSize;
  const { data, count } = await applyFilters(
    supabase.from("rd_forms_view").select("*", { count: "exact" }),
  )
    .order("created_at", { ascending: false })
    .range(start, start + pageSize - 1);

  return {
    rows: (data ?? []).map(mapForm),
    total: count ?? 0,
    page,
    pageSize,
  };
}

/** Detail form + its lines (ordered by section then sort_order). */
export async function getRdFormById(id: string): Promise<RdForm | null> {
  if (!isSupabaseConfigured) {
    const form = MOCK_RD_FORMS.find((f) => f.id === id);
    return form ? { ...form } : null;
  }

  const supabase = await createClient();
  const { data: formRow } = await supabase
    .from("rd_forms_view")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!formRow) return null;

  const { data: lineRows } = await supabase
    .from("rd_form_lines")
    .select("*")
    .eq("form_id", id)
    .order("section", { ascending: true })
    .order("sort_order", { ascending: true });

  return { ...mapForm(formRow), lines: (lineRows ?? []).map(mapLine) };
}

/** Auto-generate the next R/D number for the given date's year. */
export async function getNextRdNumber(
  date: string | Date = new Date(),
  pattern: string = DEFAULT_RD_PATTERN,
): Promise<string> {
  const year = new Date(date).getFullYear();

  if (!isSupabaseConfigured) {
    const maxSeq = MOCK_RD_FORMS.reduce((max, f) => {
      if (new Date(f.created_at).getFullYear() !== year) return max;
      // Default pattern "RD/{seq3}/..." → seq is the 2nd "/"-segment.
      const seq = parseInt(f.form_number.split("/")[1] ?? "", 10) || 0;
      return Math.max(max, seq);
    }, 0);
    return formatRdNumber(maxSeq + 1, date, pattern);
  }

  const supabase = await createClient();
  const { data } = await supabase.rpc("next_rd_seq", { p_year: year });
  return formatRdNumber(Number(data) || 1, date, pattern);
}
