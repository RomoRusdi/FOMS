import { z } from "zod";

export const receiptSchema = z.object({
  companyId: z.string().min(1, "Perusahaan wajib dipilih"),
  date: z.string().min(1, "Tanggal wajib diisi"),
  amount: z
    .number({ message: "Nominal wajib diisi" })
    .int()
    .positive("Nominal harus lebih dari 0"),
  description: z.string().trim().min(1, "Keperluan wajib diisi"),
  vesselId: z.string().nullish(),
  status: z.enum(["Lunas", "Pending", "Draft"]).default("Lunas"),
  // Payment account + signer shown on this kwitansi.
  bankName: z.string().trim().default(""),
  bankAccountName: z.string().trim().default(""),
  bankAccountNumber: z.string().trim().default(""),
  signerName: z.string().trim().default(""),
});

export type ReceiptInput = z.infer<typeof receiptSchema>;

export const settingsSchema = z.object({
  companyName: z.string().trim().default(""),
  companyAddress: z.string().trim().default(""),
  city: z.string().trim().default(""),
  bankName: z.string().trim().default(""),
  bankAccountName: z.string().trim().default(""),
  bankAccountNumber: z.string().trim().default(""),
  signerName: z.string().trim().default(""),
  receiptPattern: z.string().trim().min(1, "Pola nomor wajib diisi"),
});

export type SettingsInput = z.infer<typeof settingsSchema>;

/* Receiving / Delivery Form (modul R/D — PRD §9) ------------------------ */

const MANPOWER = z
  .number()
  .int("Harus bilangan bulat")
  .min(0, "Tidak boleh negatif")
  .max(999, "Maksimal 999")
  .default(0);

export const rdFormLineSchema = z.object({
  section: z.enum(["receiving", "delivery"]),
  sort_order: z.number().int().min(0).default(0),
  estimated_commence: z.string().min(1, "Estimasi commence wajib diisi"),
  actual_commence: z.string().nullish(),
  cargo_owner: z.string().trim().min(1, "Cargo owner wajib diisi"),
  party_in_charge: z.string().trim().default(""),
  contact_person: z.string().trim().default(""),
  contact_phone: z.string().trim().default(""),
  contact_email: z
    .string()
    .trim()
    .default("")
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Format email tidak valid",
    ),
  qty: z
    .number({ message: "Qty wajib diisi" })
    .min(0, "Qty tidak boleh negatif")
    .default(0),
  qty_unit: z.enum(["Unit", "Parts"]).default("Unit"),
  driver_cbu: MANPOWER,
  operator_hh: MANPOWER,
  yard_men: MANPOWER,
  mechanical_equipment: z.string().trim().default(""),
  std_hours: z.number().min(0, "Tidak boleh negatif").default(0),
  realisation_hours: z.number().min(0, "Tidak boleh negatif").default(0),
});

export type RdFormLineInput = z.infer<typeof rdFormLineSchema>;

export const rdFormSchema = z
  .object({
    form_type: z.enum(["Receiving", "Delivery", "Both"], {
      message: "Jenis form wajib dipilih",
    }),
    receiving_info_from: z.string().trim().default(""),
    receiving_info_at: z.string().nullish(),
    delivery_info_from: z.string().trim().default(""),
    delivery_info_at: z.string().nullish(),
    status: z.enum(["Draft", "Final"]).default("Draft"),
    notes: z.string().trim().default(""),
    lines: z.array(rdFormLineSchema).default([]),
  })
  .superRefine((val, ctx) => {
    const needReceiving =
      val.form_type === "Receiving" || val.form_type === "Both";
    const needDelivery =
      val.form_type === "Delivery" || val.form_type === "Both";
    const receiving = val.lines.filter((l) => l.section === "receiving");
    const delivery = val.lines.filter((l) => l.section === "delivery");

    if (needReceiving && receiving.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Tambahkan minimal 1 baris untuk section Receiving",
        path: ["lines"],
      });
    }
    if (needDelivery && delivery.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Tambahkan minimal 1 baris untuk section Delivery",
        path: ["lines"],
      });
    }
    // qty > 0 wajib saat Final; boleh 0 saat Draft.
    if (val.status === "Final") {
      val.lines.forEach((l, i) => {
        if (l.qty <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Qty harus lebih dari 0 saat form Final",
            path: ["lines", i, "qty"],
          });
        }
      });
    }
  });

export type RdFormInput = z.infer<typeof rdFormSchema>;

/* Laporan Biaya Operasional (modul Laporan) ----------------------------- */

export const opReportItemSchema = z.object({
  description: z.string().trim().min(1, "Deskripsi wajib diisi"),
  qty: z.number().nonnegative("Qty tidak boleh negatif").nullable().default(null),
  unit: z.string().trim().default(""),
  unit_price: z
    .number()
    .int()
    .nonnegative("Harga tidak boleh negatif")
    .nullable()
    .default(null),
  amount: z
    .number({ message: "Jumlah wajib diisi" })
    .int()
    .nonnegative("Jumlah tidak boleh negatif")
    .default(0),
  sort_order: z.number().int().min(0).default(0),
});

export const opReportSectionSchema = z.object({
  title: z.string().trim().min(1, "Nama seksi wajib diisi"),
  subtotal_label: z.string().trim().default(""),
  sort_order: z.number().int().min(0).default(0),
  items: z.array(opReportItemSchema).default([]),
});

export const opReportSchema = z
  .object({
    company_name: z.string().trim().default(""),
    period_label: z.string().trim().min(1, "Periode wajib diisi"),
    title: z.string().trim().default("Laporan Biaya Operasional"),
    notes: z.string().trim().default(""),
    status: z.enum(["Draft", "Final"]).default("Draft"),
    sections: z.array(opReportSectionSchema).default([]),
    // Laporan dari pesan WhatsApp (alur Laporan Oto): pesan asli + data per bagian.
    teks: z.string().max(50000, "Pesan terlalu panjang").default(""),
    data: z.object({ bagian: z.array(z.any()) }).passthrough().nullable().default(null),
  })
  .superRefine((val, ctx) => {
    const totalItems = val.sections.reduce((n, s) => n + s.items.length, 0);
    if (val.status === "Final" && totalItems === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Tambahkan minimal 1 item sebelum finalkan",
        path: ["sections"],
      });
    }
  });

export type OpReportItemInput = z.infer<typeof opReportItemSchema>;
export type OpReportSectionInput = z.infer<typeof opReportSectionSchema>;
export type OpReportInput = z.infer<typeof opReportSchema>;

export const companySchema = z.object({
  company_name: z.string().trim().min(1, "Nama PT wajib diisi"),
  address: z.string().trim().default(""),
  pic: z.string().trim().default(""),
  phone: z.string().trim().default(""),
});

export const vesselSchema = z.object({
  vessel_name: z.string().trim().min(1, "Nama kapal wajib diisi"),
  code: z.string().trim().default(""),
  owner: z.string().trim().default(""),
});
