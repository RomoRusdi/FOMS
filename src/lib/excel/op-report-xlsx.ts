import ExcelJS from "exceljs";
import type { OpReport, OpReportItem, OpReportSection } from "@/lib/types";

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// Palette (ARGB) tuned to the reference layout.
const NAVY = "FF1F3864";
const BLUE = "FF2E5496";
const BROWN = "FFC55A11";
const PEACH = "FFFCE4D6";
const PEACH_DK = "FFF8CBAD";
const WHITE = "FFFFFFFF";
const INK = "FF1A1A1A";
const GRID = "FFBFBFBF";

const RP_FMT = '"Rp" #,##0;[Red]-"Rp" #,##0';

const solid = (argb: string): ExcelJS.Fill => ({
  type: "pattern",
  pattern: "solid",
  fgColor: { argb },
});
const thin: Partial<ExcelJS.Border> = { style: "thin", color: { argb: GRID } };
const boxed: Partial<ExcelJS.Borders> = {
  top: thin,
  left: thin,
  bottom: thin,
  right: thin,
};

/** "2 Shift" · "4" · "" from qty + unit. */
function qtyUnit(item: OpReportItem): string {
  if (item.qty == null) return item.unit || "";
  const n = Number.isInteger(item.qty) ? String(item.qty) : String(item.qty);
  return item.unit ? `${n} ${item.unit}` : n;
}

function sectionSubtotal(s: OpReportSection): number {
  return s.items.reduce((n, i) => n + i.amount, 0);
}

export function opReportFilename(report: OpReport): string {
  const period = (report.period_label || "periode").replace(/[\\/\s]+/g, "-");
  return `Laporan-Biaya-Operasional-${period}.xlsx`;
}

export async function buildOpReportBlob(report: OpReport): Promise<Blob> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "FOMS";
  const ws = wb.addWorksheet("Biaya Operasional", {
    properties: { defaultRowHeight: 16 },
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1 },
  });

  const widths = [6, 54, 16, 16, 18];
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w));

  const paint = (
    rowNo: number,
    fill: string | null,
    opts: { color?: string; bold?: boolean; border?: boolean } = {},
  ) => {
    for (let c = 1; c <= 5; c++) {
      const cell = ws.getCell(rowNo, c);
      if (fill) cell.fill = solid(fill);
      cell.font = {
        name: "Calibri",
        size: 10,
        color: { argb: opts.color ?? INK },
        bold: opts.bold ?? false,
      };
      if (opts.border) cell.border = boxed;
    }
  };

  // — Kop —
  ws.mergeCells("A1:E1");
  ws.getCell("A1").value = (report.company_name || "—").toUpperCase();
  ws.getRow(1).height = 26;
  paint(1, NAVY, { color: WHITE, bold: true });
  ws.getCell("A1").font = { name: "Calibri", size: 18, bold: true, color: { argb: WHITE } };
  ws.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };

  ws.mergeCells("A2:E2");
  ws.getCell("A2").value = (report.title || "LAPORAN BIAYA OPERASIONAL").toUpperCase();
  paint(2, NAVY, { color: WHITE, bold: true });
  ws.getCell("A2").font = { name: "Calibri", size: 12, bold: true, color: { argb: WHITE } };
  ws.getCell("A2").alignment = { horizontal: "center", vertical: "middle" };

  ws.mergeCells("A3:E3");
  ws.getCell("A3").value = `Periode: ${report.period_label || "—"}`;
  paint(3, NAVY, { color: WHITE });
  ws.getCell("A3").font = { name: "Calibri", size: 10, italic: true, color: { argb: WHITE } };
  ws.getCell("A3").alignment = { horizontal: "center", vertical: "middle" };

  // — Column header (row 5) —
  const HEAD = 5;
  const heads = ["No.", "Deskripsi", "Qty / Satuan", "Harga Satuan", "Jumlah"];
  heads.forEach((h, i) => {
    const cell = ws.getCell(HEAD, i + 1);
    cell.value = h;
    cell.alignment = { horizontal: i === 1 ? "left" : "center", vertical: "middle" };
  });
  paint(HEAD, BLUE, { color: WHITE, bold: true, border: true });
  ws.getRow(HEAD).height = 18;

  const sections = [...(report.sections ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  let r = HEAD + 1;

  for (const s of sections) {
    // Section banner
    ws.mergeCells(r, 1, r, 5);
    ws.getCell(r, 1).value = s.title || "SEKSI";
    ws.getCell(r, 1).alignment = { horizontal: "left", vertical: "middle", indent: 1 };
    paint(r, BROWN, { color: WHITE, bold: true, border: true });
    r++;

    const items = [...s.items].sort((a, b) => a.sort_order - b.sort_order);
    items.forEach((it, i) => {
      ws.getCell(r, 1).value = i + 1;
      ws.getCell(r, 2).value = it.description;
      ws.getCell(r, 3).value = qtyUnit(it);
      if (it.unit_price != null) {
        ws.getCell(r, 4).value = it.unit_price;
        ws.getCell(r, 4).numFmt = RP_FMT;
      }
      ws.getCell(r, 5).value = it.amount;
      ws.getCell(r, 5).numFmt = RP_FMT;
      paint(r, PEACH, { border: true });
      ws.getCell(r, 1).alignment = { horizontal: "center" };
      ws.getCell(r, 2).alignment = { horizontal: "left", wrapText: true };
      ws.getCell(r, 3).alignment = { horizontal: "center" };
      ws.getCell(r, 4).alignment = { horizontal: "right" };
      ws.getCell(r, 5).alignment = { horizontal: "right" };
      r++;
    });

    // Subtotal
    ws.mergeCells(r, 1, r, 4);
    ws.getCell(r, 1).value = `Subtotal ${s.subtotal_label || s.title}`;
    ws.getCell(r, 1).alignment = { horizontal: "right", vertical: "middle" };
    ws.getCell(r, 5).value = sectionSubtotal(s);
    ws.getCell(r, 5).numFmt = RP_FMT;
    ws.getCell(r, 5).alignment = { horizontal: "right" };
    paint(r, PEACH_DK, { bold: true, border: true });
    r++;
  }

  // — Grand total —
  ws.mergeCells(r, 1, r, 4);
  ws.getCell(r, 1).value = "TOTAL BIAYA OPERASIONAL";
  ws.getCell(r, 1).alignment = { horizontal: "right", vertical: "middle" };
  ws.getCell(r, 5).value = sections.reduce((n, s) => n + sectionSubtotal(s), 0);
  ws.getCell(r, 5).numFmt = RP_FMT;
  ws.getCell(r, 5).alignment = { horizontal: "right" };
  paint(r, NAVY, { color: WHITE, bold: true, border: true });
  ws.getRow(r).height = 20;

  ws.views = [{ state: "frozen", ySplit: HEAD }];

  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([buffer], { type: XLSX_MIME });
}
