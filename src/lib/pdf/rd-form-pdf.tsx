import {
  Document,
  Image,
  Page,
  pdf,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import {
  formatCommence,
  formatDateTime,
  formatHours,
  formatNumber,
} from "@/lib/format";
import type { Settings } from "@/lib/settings";
import type { RdForm, RdFormLine, RdSection } from "@/lib/types";
import { COMPANY_LOGO } from "./company-logo";

const INK = "#111827";

// Column order = PRD §4.2 (13 asli) + kolom "No." di depan. Lebar % = 100.
// Selisih TIDAK jadi kolom badan tabel — hanya muncul di baris total.
type Align = "left" | "center" | "right";
interface Col {
  key: string;
  w: number;
  align: Align;
}
const COLS: Col[] = [
  { key: "no", w: 3, align: "center" },
  { key: "est", w: 8, align: "left" },
  { key: "act", w: 8, align: "left" },
  { key: "cargo", w: 11, align: "left" },
  { key: "party", w: 12.5, align: "left" },
  { key: "contact", w: 8, align: "left" },
  { key: "tlp", w: 11, align: "left" },
  { key: "qty", w: 6, align: "right" },
  { key: "driver", w: 5, align: "center" },
  { key: "operator", w: 5, align: "center" },
  { key: "yard", w: 5, align: "center" },
  { key: "mech", w: 8.5, align: "left" },
  { key: "std", w: 4.5, align: "right" },
  { key: "real", w: 4.5, align: "right" },
];

// Grup header (colSpan diwakili lebar gabungan). Sum = 100.
const GROUPS = [
  { label: "", w: 3 },
  { label: "Jadwal", w: 16 },
  { label: "Pihak", w: 42.5 },
  { label: "Muatan", w: 6 },
  { label: "Tenaga & alat", w: 23.5 },
  { label: "Waktu (Hr)", w: 9 },
];

/** Insert zero-width spaces so react-pdf can wrap long unbroken tokens. */
const ZWSP = "\u200B";
function breakable(s: string): string {
  if (!s) return "";
  return s
    .replace(/([@./_-])/g, `$1${ZWSP}`)
    .replace(/(\S{16})(?=\S)/g, `$1${ZWSP}`);
}

/**
 * Signed variance with ASCII sign only. The app-wide formatVariance uses the
 * U+2212 minus, which Helvetica's WinAnsi encoding can't render in the PDF.
 */
function pdfVariance(v: number): string {
  const n = Number(v) || 0;
  if (n === 0) return "0";
  const body = formatHours(Math.abs(n));
  return n > 0 ? `+${body}` : `-${body}`;
}

function colLabel(key: string, section: RdSection): string {
  const word = section === "delivery" ? "Delivery" : "Receiving";
  switch (key) {
    case "no": return "No.";
    case "est": return `Estimated Commence ${word} (Date/hr)`;
    case "act": return `Actual Commence ${word} (Date/Hr)`;
    case "cargo": return "Nominated Cargo Owner";
    case "party": return "Nominated Party In Charge (Forwarder/Importir/PPJK)";
    case "contact": return "Contact Person";
    case "tlp": return "Tlp./ Email";
    case "qty": return `Qty ${word} (Unit/Parts)`;
    case "driver": return "Driver CBU (Men)";
    case "operator": return "Operator HH (Men)";
    case "yard": return "Yard men (Parts)";
    case "mech": return "Mechanical Equipment";
    case "std": return "STD (Hr)";
    case "real": return "Realisation (Hr)";
    default: return "";
  }
}

function cellValue(key: string, l: RdFormLine, index: number): string {
  switch (key) {
    case "no": return String(index + 1);
    case "est": return formatCommence(l.estimated_commence);
    case "act": return formatCommence(l.actual_commence);
    case "cargo": return breakable(l.cargo_owner);
    case "party": return breakable(l.party_in_charge);
    case "contact": return breakable(l.contact_person);
    case "tlp":
      return breakable([l.contact_phone, l.contact_email].filter(Boolean).join(" / "));
    case "qty": return formatNumber(l.qty);
    case "driver": return String(l.driver_cbu);
    case "operator": return String(l.operator_hh);
    case "yard": return String(l.yard_men);
    case "mech": return breakable(l.mechanical_equipment);
    case "std": return formatHours(l.std_hours);
    case "real": return formatHours(l.realisation_hours);
    default: return "";
  }
}

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 7,
    color: INK,
    backgroundColor: "#ffffff",
    paddingVertical: 20,
    paddingHorizontal: 22,
  },
  kop: {
    position: "relative",
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1.5,
    borderBottomColor: INK,
    paddingBottom: 6,
  },
  kopLogo: { position: "absolute", left: 6, top: 2, width: 50, height: 50 },
  kopName: { fontSize: 13, fontFamily: "Helvetica-Bold", letterSpacing: 0.5 },
  kopAddr: { fontSize: 8, marginTop: 2, color: "#374151" },
  title: { fontSize: 11, fontFamily: "Helvetica-Bold", textAlign: "center", marginTop: 10 },

  infoBlock: { marginTop: 8, marginBottom: 6 },
  infoLine: { flexDirection: "row", marginTop: 2, fontSize: 8 },
  infoLabel: { fontFamily: "Helvetica-Bold" },
  infoVal: { flex: 1 },
  infoDate: { fontFamily: "Helvetica-Bold", marginLeft: 12 },

  tableWrap: { marginTop: 10 },
  tableTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  table: { borderTopWidth: 1, borderLeftWidth: 1, borderColor: INK },
  row: { flexDirection: "row" },
  totalRow: { backgroundColor: "#f3f4f6" },

  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: INK,
    paddingVertical: 2.5,
    paddingHorizontal: 3,
    justifyContent: "center",
  },
  groupCell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: INK,
    paddingVertical: 3,
    paddingHorizontal: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  groupText: { fontSize: 6, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.3 },
  headText: { fontSize: 6.5, fontFamily: "Helvetica-Bold", textAlign: "center" },
  bodyText: { fontSize: 7 },
  totalText: { fontSize: 7, fontFamily: "Helvetica-Bold" },
  deltaText: { fontSize: 5.5, fontFamily: "Helvetica-Bold", textAlign: "right", color: "#374151" },
});

function InfoLine({
  label,
  value,
  date,
}: {
  label: string;
  value: string;
  date: string;
}) {
  return (
    <View style={styles.infoLine}>
      <Text style={styles.infoLabel}>- {label} : </Text>
      <Text style={styles.infoVal}>{value || "—"}</Text>
      <Text style={styles.infoDate}>Date/hr : {date || "—"}</Text>
    </View>
  );
}

function SectionTable({
  title,
  section,
  lines,
}: {
  title: string;
  section: RdSection;
  lines: RdFormLine[];
}) {
  const sorted = [...lines].sort((a, b) => a.sort_order - b.sort_order);
  const sum = (pick: (l: RdFormLine) => number) =>
    Number(sorted.reduce((s, l) => s + pick(l), 0).toFixed(2));
  const totals = {
    qty: sum((l) => l.qty),
    driver: sum((l) => l.driver_cbu),
    operator: sum((l) => l.operator_hh),
    yard: sum((l) => l.yard_men),
    std: sum((l) => l.std_hours),
    real: sum((l) => l.realisation_hours),
    variance: sum((l) => l.variance_hours),
  };

  const totalCell = (key: string): string => {
    switch (key) {
      case "cargo": return "TOTAL";
      case "qty": return formatNumber(totals.qty);
      case "driver": return String(totals.driver);
      case "operator": return String(totals.operator);
      case "yard": return String(totals.yard);
      case "std": return formatHours(totals.std);
      default: return "";
    }
  };

  return (
    <View style={styles.tableWrap} wrap={false}>
      <Text style={styles.tableTitle}>{title}</Text>
      <View style={styles.table}>
        {/* group header */}
        <View style={styles.row}>
          {GROUPS.map((g, i) => (
            <View key={i} style={[styles.groupCell, { width: `${g.w}%` }]}>
              <Text style={styles.groupText}>{g.label}</Text>
            </View>
          ))}
        </View>
        {/* column header */}
        <View style={styles.row}>
          {COLS.map((c) => (
            <View key={c.key} style={[styles.cell, { width: `${c.w}%`, alignItems: "center" }]}>
              <Text style={styles.headText}>{colLabel(c.key, section)}</Text>
            </View>
          ))}
        </View>
        {/* body */}
        {sorted.map((l, idx) => (
          <View key={l.id} style={styles.row} wrap={false}>
            {COLS.map((c) => (
              <View key={c.key} style={[styles.cell, { width: `${c.w}%` }]}>
                <Text style={[styles.bodyText, { textAlign: c.align }]}>
                  {cellValue(c.key, l, idx)}
                </Text>
              </View>
            ))}
          </View>
        ))}
        {/* total */}
        <View style={[styles.row, styles.totalRow]} wrap={false}>
          {COLS.map((c) =>
            c.key === "real" ? (
              <View key={c.key} style={[styles.cell, { width: `${c.w}%` }]}>
                <Text style={[styles.totalText, { textAlign: "right" }]}>
                  {formatHours(totals.real)}
                </Text>
                <Text style={styles.deltaText}>Sel {pdfVariance(totals.variance)}</Text>
              </View>
            ) : (
              <View key={c.key} style={[styles.cell, { width: `${c.w}%` }]}>
                <Text style={[styles.totalText, { textAlign: c.align }]}>
                  {totalCell(c.key)}
                </Text>
              </View>
            ),
          )}
        </View>
      </View>
    </View>
  );
}

function RdFormDocument({
  form,
  settings,
}: {
  form: RdForm;
  settings: Settings;
}) {
  const lines = form.lines ?? [];
  const receiving = lines.filter((l) => l.section === "receiving");
  const delivery = lines.filter((l) => l.section === "delivery");
  const showReceiving = form.form_type === "Receiving" || form.form_type === "Both";
  const showDelivery = form.form_type === "Delivery" || form.form_type === "Both";

  return (
    <Document title={`R/D Form ${form.form_number}`} creator="FOMS">
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.kop}>
          {/* react-pdf Image is not an <img>; alt-text rule doesn't apply. */}
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image style={styles.kopLogo} src={COMPANY_LOGO} />
          <Text style={styles.kopName}>
            {(settings.companyName || "—").toUpperCase()}
          </Text>
          {settings.companyAddress ? (
            <Text style={styles.kopAddr}>{settings.companyAddress}</Text>
          ) : null}
        </View>

        <Text style={styles.title}>
          Receiving / Delivery Form — No. {form.form_number}
        </Text>

        <View style={styles.infoBlock}>
          {showReceiving && (
            <InfoLine
              label="Receiving info from"
              value={form.receiving_info_from}
              date={form.receiving_info_at ? formatDateTime(form.receiving_info_at) : ""}
            />
          )}
          {showDelivery && (
            <InfoLine
              label="Delivery info from"
              value={form.delivery_info_from}
              date={form.delivery_info_at ? formatDateTime(form.delivery_info_at) : ""}
            />
          )}
        </View>

        {showReceiving && (
          <SectionTable title="Tabel Receiving" section="receiving" lines={receiving} />
        )}
        {showDelivery && (
          <SectionTable title="Tabel Delivery" section="delivery" lines={delivery} />
        )}
      </Page>
    </Document>
  );
}

/** Filename-safe R/D PDF name, e.g. "RD-007-VIII-26.pdf". */
export function rdFormFilename(number: string): string {
  return `${number.replace(/[\\/\s]+/g, "-")}.pdf`;
}

/** Render the R/D form to a PDF Blob (client-side). */
export async function renderRdFormBlob(
  form: RdForm,
  settings: Settings,
): Promise<Blob> {
  return pdf(<RdFormDocument form={form} settings={settings} />).toBlob();
}
