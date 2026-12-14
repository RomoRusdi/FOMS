import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { MOCK_OP_REPORTS } from "@/lib/mock";
import type {
  OpReport,
  OpReportItem,
  OpReportSection,
  OpReportStatus,
} from "@/lib/types";

export interface OpReportFilters {
  q?: string;
  status?: OpReportStatus;
  month?: number; // 1-12
  year?: number;
  page?: number;
  pageSize?: number;
}

export interface OpReportListResult {
  rows: OpReport[];
  total: number;
  page: number;
  pageSize: number;
}

export const DEFAULT_OP_PAGE_SIZE = 10;

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapReport(row: any): OpReport {
  return {
    id: String(row.id),
    company_name: row.company_name ?? "",
    period_label: row.period_label ?? "",
    title: row.title ?? "Laporan Biaya Operasional",
    notes: row.notes ?? "",
    status: (row.status as OpReportStatus) ?? "Draft",
    created_at: row.created_at,
    updated_at: row.updated_at ?? row.created_at,
    grand_total: Number(row.grand_total) || 0,
    section_count: Number(row.section_count) || 0,
    item_count: Number(row.item_count) || 0,
  };
}

function mapItem(row: any): OpReportItem {
  return {
    id: String(row.id),
    section_id: String(row.section_id),
    description: row.description ?? "",
    qty: row.qty != null ? Number(row.qty) : null,
    unit: row.unit ?? "",
    unit_price: row.unit_price != null ? Number(row.unit_price) : null,
    amount: Number(row.amount) || 0,
    sort_order: Number(row.sort_order) || 0,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function getOpReports(
  filters: OpReportFilters = {},
): Promise<OpReportListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_OP_PAGE_SIZE;

  if (!isSupabaseConfigured) {
    let rows = MOCK_OP_REPORTS.map((r) => {
      const copy: OpReport = { ...r };
      delete copy.sections;
      return copy;
    });
    if (filters.q) {
      const q = filters.q.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.company_name.toLowerCase().includes(q) ||
          r.period_label.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q),
      );
    }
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
    return { rows: rows.slice(start, start + pageSize), total, page, pageSize };
  }

  const supabase = await createClient();

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const applyFilters = (query: any) => {
    if (filters.q) {
      const q = filters.q.replace(/[%,]/g, "");
      query = query.or(
        `company_name.ilike.%${q}%,period_label.ilike.%${q}%,title.ilike.%${q}%`,
      );
    }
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
    supabase.from("op_reports_view").select("*", { count: "exact" }),
  )
    .order("created_at", { ascending: false })
    .range(start, start + pageSize - 1);

  return {
    rows: (data ?? []).map(mapReport),
    total: count ?? 0,
    page,
    pageSize,
  };
}

/** Detail report with its sections (ordered) each holding ordered items. */
export async function getOpReportById(id: string): Promise<OpReport | null> {
  if (!isSupabaseConfigured) {
    const r = MOCK_OP_REPORTS.find((x) => x.id === id);
    return r ? { ...r } : null;
  }

  const supabase = await createClient();
  const { data: reportRow } = await supabase
    .from("op_reports_view")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!reportRow) return null;

  const { data: sectionRows } = await supabase
    .from("op_report_sections")
    .select("*")
    .eq("report_id", id)
    .order("sort_order", { ascending: true });

  const sections: OpReportSection[] = [];
  for (const s of sectionRows ?? []) {
    const { data: itemRows } = await supabase
      .from("op_report_items")
      .select("*")
      .eq("section_id", s.id)
      .order("sort_order", { ascending: true });
    sections.push({
      id: String(s.id),
      report_id: String(s.report_id),
      title: s.title ?? "",
      subtotal_label: s.subtotal_label ?? "",
      sort_order: Number(s.sort_order) || 0,
      items: (itemRows ?? []).map(mapItem),
    });
  }

  // teks/data tidak ada di op_reports_view (kolom baru), jadi diambil langsung.
  const { data: wa } = await supabase
    .from("op_reports")
    .select("teks, data")
    .eq("id", id)
    .maybeSingle();
  if (wa) return { ...mapReport(reportRow), sections, teks: wa.teks ?? "", data: wa.data ?? null };

  return { ...mapReport(reportRow), sections };
}
