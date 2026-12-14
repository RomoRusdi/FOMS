export type ReceiptStatus = "Lunas" | "Pending" | "Draft";

export interface Company {
  id: string;
  company_name: string;
  address: string | null;
  phone: string | null;
  pic: string | null;
  status: "Aktif" | "Nonaktif";
}

export interface Vessel {
  id: string;
  vessel_name: string;
  code: string | null;
  owner: string | null;
  status: "Aktif" | "Nonaktif";
}

export interface ExpenseCategory {
  id: string;
  category_name: string;
}

export interface Receipt {
  id: string;
  receipt_number: string;
  company_id: string | null;
  company_name: string;
  vessel_id: string | null;
  vessel_name: string | null;
  payment_description: string;
  payment_amount: number;
  payment_amount_words: string;
  payment_date: string; // ISO date
  status: ReceiptStatus;
  // Per-receipt payment account + signer snapshot (empty = fall back to Settings).
  bank_name: string;
  bank_account_name: string;
  bank_account_number: string;
  signer_name: string;
  pdf_url: string | null;
  created_at: string;
}

/* Receiving / Delivery Form (modul R/D) --------------------------------- */

export type RdFormType = "Receiving" | "Delivery" | "Both";
export type RdSection = "receiving" | "delivery";
export type RdStatus = "Draft" | "Final";
export type QtyUnit = "Unit" | "Parts";

export interface RdFormLine {
  id: string;
  form_id: string;
  section: RdSection;
  sort_order: number;
  estimated_commence: string | null; // ISO timestamp
  actual_commence: string | null; // ISO timestamp
  cargo_owner: string;
  party_in_charge: string;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  qty: number;
  qty_unit: QtyUnit;
  driver_cbu: number;
  operator_hh: number;
  yard_men: number;
  mechanical_equipment: string;
  std_hours: number;
  realisation_hours: number;
  /** Generated: realisation_hours − std_hours. */
  variance_hours: number;
  created_at: string;
}

export interface RdForm {
  id: string;
  form_number: string;
  form_type: RdFormType;
  receiving_info_from: string;
  receiving_info_at: string | null;
  delivery_info_from: string;
  delivery_info_at: string | null;
  status: RdStatus;
  notes: string;
  created_at: string;
  updated_at: string;
  // Aggregates from rd_forms_view (0 when the form has no lines yet).
  line_count: number;
  total_qty: number;
  total_std_hours: number;
  total_realisation_hours: number;
  total_variance_hours: number;
  /** First line's cargo owner — a compact label for the list. */
  primary_cargo_owner: string;
  /** Populated only by getRdFormById (detail view). */
  lines?: RdFormLine[];
}

/* Laporan Biaya Operasional (modul Laporan) ----------------------------- */

export type OpReportStatus = "Draft" | "Final";

export interface OpReportItem {
  id: string;
  section_id: string;
  description: string;
  qty: number | null;
  unit: string;
  unit_price: number | null;
  amount: number;
  sort_order: number;
}

export interface OpReportSection {
  id: string;
  report_id: string;
  title: string;
  /** Label after "Subtotal ..." (defaults to a short form of title). */
  subtotal_label: string;
  sort_order: number;
  items: OpReportItem[];
}

export interface OpReport {
  id: string;
  company_name: string;
  period_label: string;
  title: string;
  notes: string;
  status: OpReportStatus;
  created_at: string;
  updated_at: string;
  // Aggregates from op_reports_view.
  grand_total: number;
  section_count: number;
  item_count: number;
  /** Populated only by getOpReportById (detail view). */
  sections?: OpReportSection[];
  /** Laporan dari pesan WhatsApp (alur Laporan Oto). data null = diisi manual. Detail only. */
  teks?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
}

export interface MonthlyPoint {
  /** Short month label, e.g. "Jul". */
  month: string;
  /** Total expense for the month, in rupiah. */
  total: number;
}

export interface NamedTotal {
  name: string;
  /** Total in rupiah. */
  total: number;
}

export interface StatDelta {
  label: string;
  tone: "success" | "warning" | "neutral";
}

export interface DashboardData {
  stats: {
    totalReceipts: number;
    totalExpense: number;
    expenseThisMonth: number;
    totalCompanies: number;
    totalVessels: number;
    deltas: {
      receipts: StatDelta;
      expense: StatDelta;
      thisMonth: StatDelta;
      companies: StatDelta;
      vessels: StatDelta;
    };
  };
  monthly: MonthlyPoint[];
  perCompany: NamedTotal[];
  perVessel: NamedTotal[];
  recentReceipts: Receipt[];
  updatedAt: string;
}
