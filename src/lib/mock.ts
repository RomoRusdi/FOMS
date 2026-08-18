import { terbilang } from "./terbilang";
import type {
  Company,
  DashboardData,
  MonthlyPoint,
  NamedTotal,
  OpReport,
  OpReportItem,
  OpReportSection,
  RdForm,
  RdFormLine,
  RdSection,
  Receipt,
  Vessel,
} from "./types";

/**
 * Sample data mirroring FOMS.dc.html (arah 1c). Used in DEMO mode and as the
 * source for supabase/seed.sql so a connected DB reproduces the hi-fi mock.
 */

export const MOCK_COMPANIES: Company[] = [
  { id: "c1", company_name: "PT Samudra Biru", address: "Jl. Pelabuhan No. 12, Surabaya", phone: "0812-1000-0001", pic: "Bpk. Hendra", status: "Aktif" },
  { id: "c2", company_name: "PT Dermaga Makmur", address: "Jl. Tanjung Perak No. 45, Surabaya", phone: "0812-1000-0002", pic: "Ibu Ratih", status: "Aktif" },
  { id: "c3", company_name: "PT Anugrah Logistik", address: "Jl. Kalimas Baru No. 8, Surabaya", phone: "0812-1000-0003", pic: "Bpk. Yusuf", status: "Aktif" },
  { id: "c4", company_name: "PT Bahtera Jaya", address: "Jl. Nilam Timur No. 21, Surabaya", phone: "0812-1000-0004", pic: "Ibu Sinta", status: "Aktif" },
];

export const MOCK_VESSELS: Vessel[] = [
  { id: "v1", vessel_name: "MV Sinar Jaya", code: "SJ-01", owner: "PT Samudra Biru", status: "Aktif" },
  { id: "v2", vessel_name: "KM Bahari Nusantara", code: "BN-02", owner: "PT Dermaga Makmur", status: "Aktif" },
  { id: "v3", vessel_name: "MV Cakra Buana", code: "CB-03", owner: "PT Anugrah Logistik", status: "Aktif" },
  { id: "v4", vessel_name: "KM Teluk Intan", code: "TI-04", owner: "PT Bahtera Jaya", status: "Aktif" },
  { id: "v5", vessel_name: "MV Samudra Rezeki", code: "SR-05", owner: "PT Samudra Biru", status: "Aktif" },
];

const JT = 1_000_000;

const MONTHS: [string, number][] = [
  ["Jan", 38], ["Feb", 52], ["Mar", 44], ["Apr", 61],
  ["Mei", 49], ["Jun", 73], ["Jul", 58], ["Agu", 66],
  ["Sep", 41], ["Okt", 70], ["Nov", 63], ["Des", 80],
];

export const MOCK_MONTHLY: MonthlyPoint[] = MONTHS.map(([month, jt]) => ({
  month,
  total: jt * JT,
}));

export const MOCK_PER_VESSEL: NamedTotal[] = [
  { name: "MV Sinar Jaya", total: 128 * JT },
  { name: "KM Bahari Nusantara", total: 96 * JT },
  { name: "MV Cakra Buana", total: 74 * JT },
  { name: "KM Teluk Intan", total: 58 * JT },
  { name: "MV Samudra Rezeki", total: 41 * JT },
];

export const MOCK_PER_COMPANY: NamedTotal[] = [
  { name: "PT Samudra Biru", total: 162 * JT },
  { name: "PT Dermaga Makmur", total: 118 * JT },
  { name: "PT Anugrah Logistik", total: 88 * JT },
  { name: "PT Bahtera Jaya", total: 54 * JT },
];

type RawReceipt = [string, string, string | null, number, string, Receipt["status"], string];

const RAW_RECEIPTS: RawReceipt[] = [
  ["009/VII/26", "PT Samudra Biru", "MV Sinar Jaya", 2_500_000, "2026-07-22", "Lunas", "Jasa bongkar muat kargo — sewa forklift 1 shift, trailer 2 rit, dan BBM operasional."],
  ["008/VII/26", "PT Dermaga Makmur", "KM Bahari Nusantara", 12_750_000, "2026-07-21", "Lunas", "Sewa crane dan operator untuk bongkar peti kemas 2 hari."],
  ["007/VII/26", "PT Anugrah Logistik", "MV Cakra Buana", 5_100_000, "2026-07-20", "Pending", "Jasa lashing dan buruh angkut muatan curah."],
  ["006/VII/26", "PT Bahtera Jaya", "KM Teluk Intan", 8_900_000, "2026-07-19", "Lunas", "Transportasi trailer dan dolly heavy antar dermaga."],
  ["005/VII/26", "PT Samudra Biru", "MV Samudra Rezeki", 3_400_000, "2026-07-18", "Draft", "Sewa alat berat forklift setengah hari."],
  ["004/VII/26", "PT Dermaga Makmur", null, 21_000_000, "2026-07-17", "Lunas", "Paket jasa bongkar muat penuh termasuk BBM dan operator."],
];

export const MOCK_RECEIPTS: Receipt[] = RAW_RECEIPTS.map(
  ([receipt_number, company_name, vessel_name, amount, date, status, desc], i) => ({
    id: `r${i + 1}`,
    receipt_number,
    company_id: MOCK_COMPANIES.find((c) => c.company_name === company_name)?.id ?? null,
    company_name,
    vessel_id: MOCK_VESSELS.find((v) => v.vessel_name === vessel_name)?.id ?? null,
    vessel_name,
    payment_description: desc,
    payment_amount: amount,
    payment_amount_words: terbilang(amount),
    payment_date: date,
    status,
    bank_name: "",
    bank_account_name: "",
    bank_account_number: "",
    signer_name: "",
    pdf_url: null,
    created_at: `${date}T09:00:00Z`,
  }),
);

/* Receiving / Delivery Forms (modul R/D — data terminal CBU) ------------- */

function rdLine(
  section: RdSection,
  order: number,
  partial: Partial<RdFormLine>,
): RdFormLine {
  const std = partial.std_hours ?? 0;
  const real = partial.realisation_hours ?? 0;
  return {
    id: partial.id ?? `${section}-${order}`,
    form_id: partial.form_id ?? "",
    section,
    sort_order: order,
    estimated_commence: partial.estimated_commence ?? null,
    actual_commence: partial.actual_commence ?? null,
    cargo_owner: partial.cargo_owner ?? "",
    party_in_charge: partial.party_in_charge ?? "",
    contact_person: partial.contact_person ?? "",
    contact_phone: partial.contact_phone ?? "",
    contact_email: partial.contact_email ?? "",
    qty: partial.qty ?? 0,
    qty_unit: partial.qty_unit ?? "Unit",
    driver_cbu: partial.driver_cbu ?? 0,
    operator_hh: partial.operator_hh ?? 0,
    yard_men: partial.yard_men ?? 0,
    mechanical_equipment: partial.mechanical_equipment ?? "",
    std_hours: std,
    realisation_hours: real,
    variance_hours: Number((real - std).toFixed(2)),
    created_at: partial.created_at ?? "2026-08-01T08:00:00Z",
  };
}

type RdFormBase = Omit<
  RdForm,
  | "line_count"
  | "total_qty"
  | "total_std_hours"
  | "total_realisation_hours"
  | "total_variance_hours"
  | "primary_cargo_owner"
  | "lines"
>;

function rdForm(base: RdFormBase, lines: RdFormLine[]): RdForm {
  const withForm = lines.map((l) => ({ ...l, form_id: base.id }));
  const sum = (pick: (l: RdFormLine) => number) =>
    Number(withForm.reduce((s, l) => s + pick(l), 0).toFixed(2));
  return {
    ...base,
    line_count: withForm.length,
    total_qty: sum((l) => l.qty),
    total_std_hours: sum((l) => l.std_hours),
    total_realisation_hours: sum((l) => l.realisation_hours),
    total_variance_hours: sum((l) => l.variance_hours),
    primary_cargo_owner:
      withForm.find((l) => l.cargo_owner)?.cargo_owner ?? "",
    lines: withForm,
  };
}

export const MOCK_RD_FORMS: RdForm[] = [
  rdForm(
    {
      id: "rd1",
      form_number: "RD/003/VIII/26",
      form_type: "Both",
      receiving_info_from: "PT Toyota Astra Motor",
      receiving_info_at: "2026-08-08T06:30:00+07:00",
      delivery_info_from: "PT Kamadjaja Logistics",
      delivery_info_at: "2026-08-09T08:00:00+07:00",
      status: "Final",
      notes: "Receiving unit CBU dari MV Hoegh Trove lalu delivery ke dealer.",
      created_at: "2026-08-08T05:12:00Z",
      updated_at: "2026-08-09T11:40:00Z",
    },
    [
      rdLine("receiving", 0, {
        estimated_commence: "2026-08-08T06:30:00+07:00",
        actual_commence: "2026-08-08T07:10:00+07:00",
        cargo_owner: "PT Toyota Astra Motor",
        party_in_charge: "PT Yusen Logistics Indonesia",
        contact_person: "Bpk. Andi Pratama",
        contact_phone: "0821-9988-7766",
        contact_email: "andi.pratama@tam.co.id",
        qty: 320,
        qty_unit: "Unit",
        driver_cbu: 8,
        operator_hh: 5,
        yard_men: 10,
        mechanical_equipment: "Head truck, side loader",
        std_hours: 10,
        realisation_hours: 13.5, // meleset +3,5
      }),
      rdLine("delivery", 0, {
        estimated_commence: "2026-08-09T08:00:00+07:00",
        actual_commence: "2026-08-09T08:20:00+07:00",
        cargo_owner: "PT Toyota Astra Motor",
        party_in_charge: "PT Kamadjaja Logistics",
        contact_person: "Bpk. Slamet Riyadi",
        contact_phone: "0856-1122-3344",
        contact_email: "slamet@kamadjaja.co.id",
        qty: 320,
        qty_unit: "Unit",
        driver_cbu: 8,
        operator_hh: 4,
        yard_men: 6,
        mechanical_equipment: "Car carrier trailer",
        std_hours: 9,
        realisation_hours: 8.5, // lebih cepat −0,5
      }),
    ],
  ),
  rdForm(
    {
      id: "rd2",
      form_number: "RD/002/VIII/26",
      form_type: "Receiving",
      receiving_info_from: "PT Astra Daihatsu Motor",
      receiving_info_at: "2026-08-05T07:00:00+07:00",
      delivery_info_from: "",
      delivery_info_at: null,
      status: "Final",
      notes: "Bongkar CBU blok yard C-3.",
      created_at: "2026-08-05T06:02:00Z",
      updated_at: "2026-08-05T15:20:00Z",
    },
    [
      rdLine("receiving", 0, {
        estimated_commence: "2026-08-05T07:00:00+07:00",
        actual_commence: "2026-08-05T07:25:00+07:00",
        cargo_owner: "PT Astra Daihatsu Motor",
        party_in_charge: "PT Agility International",
        contact_person: "Bpk. Rudi Hartono",
        contact_phone: "0812-3456-7890",
        contact_email: "rudi.hartono@adm.co.id",
        qty: 240,
        qty_unit: "Unit",
        driver_cbu: 6,
        operator_hh: 4,
        yard_men: 8,
        mechanical_equipment: "Head truck, forklift 3 ton",
        std_hours: 8,
        realisation_hours: 9.5,
      }),
      rdLine("receiving", 1, {
        estimated_commence: "2026-08-05T13:00:00+07:00",
        actual_commence: "2026-08-05T13:10:00+07:00",
        cargo_owner: "PT Isuzu Astra Motor Indonesia",
        party_in_charge: "PT Kamadjaja Logistics",
        contact_person: "Ibu Wulan",
        contact_phone: "0813-2211-0099",
        contact_email: "wulan@iami.co.id",
        qty: 120,
        qty_unit: "Unit",
        driver_cbu: 4,
        operator_hh: 3,
        yard_men: 6,
        mechanical_equipment: "Forklift 3 ton",
        std_hours: 5,
        realisation_hours: 5, // tepat
      }),
    ],
  ),
  rdForm(
    {
      id: "rd3",
      form_number: "RD/001/VIII/26",
      form_type: "Delivery",
      receiving_info_from: "",
      receiving_info_at: null,
      delivery_info_from: "PT Hyundai Motors Indonesia",
      delivery_info_at: "2026-08-03T09:00:00+07:00",
      status: "Draft",
      notes: "Delivery unit ke jaringan dealer Jabodetabek.",
      created_at: "2026-08-03T07:30:00Z",
      updated_at: "2026-08-03T07:30:00Z",
    },
    [
      rdLine("delivery", 0, {
        estimated_commence: "2026-08-03T09:00:00+07:00",
        actual_commence: null,
        cargo_owner: "PT Hyundai Motors Indonesia",
        party_in_charge: "PT Serviceone Indonesia (PPJK)",
        contact_person: "Bpk. Fajar Nugroho",
        contact_phone: "0878-6655-4433",
        contact_email: "fajar.nugroho@hmid.co.id",
        qty: 96,
        qty_unit: "Unit",
        driver_cbu: 5,
        operator_hh: 2,
        yard_men: 4,
        mechanical_equipment: "Car carrier trailer",
        std_hours: 6,
        realisation_hours: 11, // meleset jauh +5
      }),
    ],
  ),
];

/* Laporan Biaya Operasional (modul Laporan) ----------------------------- */

type ItemSeed = {
  description: string;
  amount: number;
  qty?: number | null;
  unit?: string;
  unit_price?: number | null;
};

function opSection(
  reportId: string,
  order: number,
  title: string,
  subtotalLabel: string,
  seeds: ItemSeed[],
): OpReportSection {
  const items: OpReportItem[] = seeds.map((s, i) => ({
    id: `${reportId}-s${order}-i${i}`,
    section_id: `${reportId}-s${order}`,
    description: s.description,
    qty: s.qty ?? null,
    unit: s.unit ?? "",
    unit_price: s.unit_price ?? null,
    amount: s.amount,
    sort_order: i,
  }));
  return {
    id: `${reportId}-s${order}`,
    report_id: reportId,
    title,
    subtotal_label: subtotalLabel,
    sort_order: order,
    items,
  };
}

function opReport(
  base: Pick<
    OpReport,
    "id" | "company_name" | "period_label" | "title" | "notes" | "status" | "created_at" | "updated_at"
  >,
  sections: OpReportSection[],
): OpReport {
  const items = sections.flatMap((s) => s.items);
  return {
    ...base,
    grand_total: items.reduce((n, i) => n + i.amount, 0),
    section_count: sections.length,
    item_count: items.length,
    sections,
  };
}

export const MOCK_OP_REPORTS: OpReport[] = [
  opReport(
    {
      id: "op1",
      company_name: "PT FAZ",
      period_label: "Juni 2026",
      title: "Laporan Biaya Operasional",
      notes: "Rekap biaya operasional forklift & perawatan unit.",
      status: "Final",
      created_at: "2026-06-30T08:00:00Z",
      updated_at: "2026-06-30T15:30:00Z",
    },
    [
      opSection("op1", 0, "BIAYA OPS FORKLIFT — DELIVERY JAP", "Delivery JAP", [
        { description: "Forklift 15 ton — Sabtu 6 Jun 2026 — Operator", amount: 400_000 },
        { description: "Forklift 15 ton — Sabtu 6 Jun 2026 — BBM", amount: 250_000 },
        { description: "E-Toll", amount: 150_000 },
        { description: "Forklift 10 ton — Cosmic Oak — Senin 8 Jun 2026 (2 shift) — Operator", qty: 2, unit: "Shift", amount: 600_000 },
        { description: "Forklift 10 ton — Cosmic Oak — Senin 8 Jun 2026 (2 shift) — BBM", amount: 300_000 },
        { description: "Forklift 15 ton — Cosmic Tiger — Senin 8 Jun 2026 (2 shift) — Operator", qty: 2, unit: "Shift", amount: 800_000 },
        { description: "Forklift 15 ton — Cosmic Tiger — Senin 8 Jun 2026 (2 shift) — BBM", amount: 350_000 },
        { description: "E-Toll", amount: 200_000 },
      ]),
      opSection("op1", 1, "BIAYA OPS FORKLIFT — KEGIATAN DI APS", "Kegiatan APS", [
        { description: "Forklift 15 ton — NOCC Eukor — Jumat 29 Mei 2026 — Operator", amount: 400_000 },
        { description: "Forklift 15 ton — NOCC Eukor — Jumat 29 Mei 2026 — BBM", amount: 250_000 },
        { description: "Forklift 10 ton — NOCC Eukor — Jumat 29 Mei 2026 — Operator", amount: 300_000 },
        { description: "Forklift 10 ton — MV Astral Ace V.429A — Minggu 31 Mei 2026 — Operator", amount: 300_000 },
        { description: "E-Toll", amount: 150_000 },
      ]),
      opSection("op1", 2, "PEMBELIAN & PERBAIKAN UNIT DOLY B 9160 UIX", "Unit Doly B 9160 UIX", [
        { description: "Ban Luar 1100 — Amora Ban (8 Jun 2026)", qty: 2, unit_price: 2_650_000, amount: 5_300_000 },
        { description: "Bongkar Pasang Ban — Amora Ban", qty: 4, amount: 250_000 },
        { description: "Ban Dalam — Amora Ban", qty: 2, amount: 400_000 },
        { description: "Valve Hino 500", qty: 1, amount: 550_000 },
        { description: "Jasa Montir", amount: 200_000 },
      ]),
    ],
  ),
  opReport(
    {
      id: "op2",
      company_name: "PT FAZ",
      period_label: "Mei 2026",
      title: "Laporan Biaya Operasional",
      notes: "",
      status: "Draft",
      created_at: "2026-05-31T09:00:00Z",
      updated_at: "2026-05-31T09:00:00Z",
    },
    [
      opSection("op2", 0, "BIAYA OPS FORKLIFT — KEGIATAN DI APS", "Kegiatan APS", [
        { description: "Forklift 15 ton — World Spirit V.338 — Jumat 6 Jun 2026 — Operator", amount: 300_000 },
        { description: "Forklift 15 ton — World Spirit V.338 — Jumat 6 Jun 2026 — BBM", amount: 250_000 },
        { description: "E-Toll", amount: 150_000 },
      ]),
    ],
  ),
];

export const MOCK_DASHBOARD: DashboardData = {
  stats: {
    totalReceipts: 150,
    totalExpense: 550 * JT,
    expenseThisMonth: 80 * JT,
    totalCompanies: 25,
    totalVessels: 18,
    deltas: {
      receipts: { label: "▲ 12% vs bln lalu", tone: "success" },
      expense: { label: "▲ 4,2% vs bln lalu", tone: "warning" },
      thisMonth: { label: "Target Rp 90jt", tone: "neutral" },
      companies: { label: "3 aktif baru", tone: "neutral" },
      vessels: { label: "12 beroperasi", tone: "success" },
    },
  },
  monthly: MOCK_MONTHLY,
  perCompany: MOCK_PER_COMPANY,
  perVessel: MOCK_PER_VESSEL,
  recentReceipts: MOCK_RECEIPTS,
  updatedAt: "2026-07-22T09:14:00Z",
};
