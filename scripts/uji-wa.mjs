// Uji: contoh pesan WhatsApp → data → isian op_reports (lolos validasi, total sama) + Excel format Laporan Oto.
// Jalankan: npm run uji:wa
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import aturan from "../src/lib/wa/aturan.js";
import contoh from "../src/lib/wa/contoh.js";
import lap from "../src/lib/wa/laporan-excel.js";
import { keInput } from "../src/lib/wa/ke-input.ts";
import { opReportSchema } from "../src/lib/validators.ts";

const data = { perusahaan: "PT FAZ", periode: "", bagian: aturan.bacaLaporan(contoh.TEKS).bagian };
const harap = lap.susun({ perusahaan: "", periode: "", bagian: contoh.DATA.bagian });

for (const status of ["Draft", "Final"]) {
  const r = opReportSchema.safeParse(keInput(data, contoh.TEKS, status));
  assert.ok(r.success, r.error?.issues[0]?.message);
  const total = r.data.sections.flatMap((s) => s.items).reduce((n, it) => n + it.amount, 0);
  assert.equal(r.data.sections.length, harap.bagian.length, "jumlah seksi");
  assert.equal(total, harap.total, "total biaya");
  assert.equal(r.data.data.bagian.length, data.bagian.length, "data per bagian ikut tersimpan");
  assert.equal(r.data.teks, contoh.TEKS, "pesan asli ikut tersimpan");
}

// Tanpa tanggal pun tetap bisa disimpan (periode wajib di FOMS).
assert.ok(opReportSchema.safeParse(keInput({ perusahaan: "", periode: "", bagian: [] }, "", "Draft")).success);

const buf = await lap.buatWorkbook(ExcelJS, data).xlsx.writeBuffer();
assert.ok(buf.byteLength > 5000, "Excel terbentuk");

console.log(`OK: ${harap.bagian.length} seksi, total ${harap.total}, Excel ${buf.byteLength} byte`);
