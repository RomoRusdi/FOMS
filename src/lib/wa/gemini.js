/*
 * Pembaca AI opsional: Google Gemini (tier gratis), lewat Interactions API.
 * bacaGemini(teks, apiKey) → { bagian, catatan_ai, tidak_terbaca: [] }  (bentuk sama dengan pembaca aturan)
 * Lempar Error berbahasa Indonesia jika gagal.
 */

const MODEL = "gemini-3.5-flash-lite";
const URL = "https://generativelanguage.googleapis.com/v1beta/interactions";

const SCHEMA = {
  type: "object", additionalProperties: false, required: ["bagian", "catatan_ai"],
  properties: {
    bagian: {
      type: "array",
      items: {
        type: "object", additionalProperties: false,
        required: ["kategori", "lokasi_pihak", "kapal", "kegiatan", "unit", "items"],
        properties: {
          kategori: { type: "string", enum: ["forklift_aps", "forklift_jap", "refund", "perbaikan_unit", "alat_mekanik"] },
          lokasi_pihak: { type: "string", description: "Company/location named in the block header, e.g. 'PT APS' or 'JAP'. Empty string if none." },
          kapal: { type: "string", description: "Vessel name tidied, e.g. 'MV Apollo First'. Empty string if none." },
          kegiatan: { type: "string", description: "Activity word in a JAP block header, e.g. 'Delivery'. Empty string if none." },
          unit: { type: "string", description: "Vehicle for perbaikan_unit, e.g. 'Tronton'. Empty string otherwise." },
          items: {
            type: "array",
            items: {
              type: "object", additionalProperties: false,
              required: ["jenis", "tanggal", "hari", "kapasitas", "shift", "keterangan", "qty", "satuan", "jumlah"],
              properties: {
                jenis: { type: "string", enum: ["operator", "bbm", "etoll", "refund", "alat", "perbaikan", "lainnya"] },
                tanggal: { type: "string", description: "YYYY-MM-DD, or empty string" },
                hari: { type: "string", description: "Day name exactly as written by the sender, capitalised (e.g. 'Kamis'), or empty string" },
                kapasitas: { type: "string", description: "Forklift capacity like '15 ton', or empty string" },
                shift: { type: "integer", description: "Number of shifts for forklift items (default 1); 0 for non-forklift items" },
                keterangan: { type: "string" },
                qty: { type: "number", description: "Quantity for refund / alat / counted items, else 0" },
                satuan: { type: "string", description: "'Shift', 'Rit', etc., or empty string" },
                jumlah: { type: "integer", description: "Line TOTAL in full rupiah" },
              },
            },
          },
        },
      },
    },
    catatan_ai: { type: "array", items: { type: "string" }, description: "Short notes in Indonesian about anything ambiguous or skipped; empty if none" },
  },
};

const SYSTEM = `You convert a field supervisor's informal WhatsApp expense notes (Indonesian, with typos) into structured data for a "Laporan Biaya Operasional". Output only data that matches the JSON schema.

How the notes are organised and how to map them:
- "Kegiatan PT JAP ..." / "Kegiatan JAP" blocks are forklift work at JAP: kategori "forklift_jap", one bagian per vessel+activity. lokasi_pihak "JAP". kapal = tidied vessel name ("Ex .Mv Apollo Firs" → "MV Apollo First", "Ex .Mv Genesis V.Nx 97" → "MV Genesis V.Nx 97"). kegiatan = the activity word in the header if any (e.g. "Delivery"), else "".
- A "KEGIATAN DI APS" block is forklift work at APS: kategori "forklift_aps", lokasi_pihak "APS", put ALL its days in ONE bagian.
- A day entry looks like: "Selasa 24 11 2026" then "Spk Forklift = 15 ton ( 2 Shift )" then cost lines. Each cost line becomes its own item carrying that day's tanggal, hari, kapasitas ("15 ton"; "10 t" → "10 ton") and shift (default 1):
"Operator = …" → jenis "operator"; "bbm = …" → jenis "bbm"; "etool = …" → jenis "etoll".
- "Ket : …" / "ket = …" lines describe that day's work: put the tidied text in keterangan of that day's operator item(s) only (not on bbm). Tidy it: fix obvious typos and capitalisation, write vessels as "MV Name", and when the ket is only a vessel name prefix it with "Kegiatan " (e.g. "Mv .Nocc Pasific" → "Kegiatan MV Nocc Pacific", "Kegiatan MV. WORLD SPIRIT V.349" → "Kegiatan MV World Spirit V.349", "Reiciving Blade D8" → "Receiving Blade D8", "- Receiving bambang djaya" → "Receiving Bambang Djaya"). For JAP operator items leave keterangan "" unless a Ket line exists.
- "refund jap" list: kategori "refund", lokasi_pihak "JAP", one bagian. Each line like "3 shift x 325 = 975 ( kpl apolo )" → jenis "refund", qty 3, satuan "Shift", jumlah 975000, keterangan from the bracket ("kpl" means kapal): "kapal MV Apollo First"; "( delivery apolo )" → "delivery MV Apollo First"; "( genesis )" → "MV Genesis".
- "biaya alat mekanik [PT X] Mv …" headers: kategori "alat_mekanik", one bagian per header. lokasi_pihak = company if named ("PT aps" → "PT APS") else "". kapal tidied ("mv World spirit v 339" → "MV World Spirit V.339", "Mv. Astral ace voy 442" → "MV Astral Ace Voy 442", "mv genesis v 97" → "MV Genesis V.97"). Lines like "doly 15 rit = 3000" → jenis "alat", keterangan "Dolly", qty 15, satuan "Rit", jumlah 3000000. The number after "=" is the line TOTAL, never the unit price. Spellings: doly → Dolly, "doly medium" → "Dolly medium", "Doly heavy" → "Dolly heavy", trailer → Trailer.
- Spare parts and repairs (filter, oli, ban, sparepart, service …) → kategori "perbaikan_unit", unit = the vehicle named (e.g. "Tronton"), jenis "perbaikan", keterangan in sentence case (e.g. "Filter oli & filter solar tronton").
- Anything that fits none of these: put it in the closest bagian with jenis "lainnya" and mention it in catatan_ai.

Money: always output full rupiah integers. "." and "," are thousands separators ("400.000" and "400,000" → 400000; "3.600" → 3600). The sender often writes amounts in thousands: after removing separators, if the number is below 10000, multiply by 1000 ("100" → 100000, "450" → 450000, "3.600" → 3600000, "325" → 325000, "370" → 370000). Numbers of 10000 and above are already full rupiah.

Dates: "Selasa 24 11 2026" → tanggal "2026-11-24", hari "Selasa". Keep hari exactly as the sender wrote it even if it looks wrong. If the year is missing, infer it from neighbouring entries.

Keep the order of bagian and items as they appear in the notes. Never invent amounts: if a line has no amount, skip it and mention it in catatan_ai. Unused fields are "" or 0. catatan_ai: short Indonesian notes about ambiguities, empty list if none.`;

async function bacaGemini(teks, apiKey) {
  if (!apiKey) throw new Error("API key Gemini belum diisi. Buka Pengaturan.");
  let resp;
  try {
    resp = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey, "Api-Revision": "2026-05-20" },
      body: JSON.stringify({
        model: MODEL,
        system_instruction: SYSTEM,
        input: `Catatan laporan dari lapangan:\n\n${teks}`,
        response_format: { type: "text", mime_type: "application/json", schema: SCHEMA },
      }),
    });
  } catch {
    throw new Error("Tidak bisa terhubung ke Gemini. Cek koneksi internet.");
  }
  const body = await resp.json().catch(() => null);
  if (!resp.ok) {
    const pesan = body?.error?.message || "";
    if (resp.status === 429) throw new Error("Kuota gratis Gemini sedang habis. Coba lagi nanti (biasanya beberapa menit, atau besok).");
    if (resp.status === 401 || (resp.status === 400 && /api.?key/i.test(pesan))) throw new Error("API key Gemini salah atau tidak berlaku. Cek di Pengaturan.");
    if (resp.status === 403) throw new Error(`API key Gemini ditolak (${pesan || "izin tidak cukup"}).`);
    throw new Error(`Gemini mengembalikan error ${resp.status}${pesan ? ": " + pesan : ""}`);
  }
  if (body?.status === "incomplete") throw new Error("Teks terlalu panjang untuk sekali baca. Coba bagi jadi dua.");
  const keluaran = (body?.steps || []).filter((s) => s.type === "model_output").pop();
  const json = (keluaran?.content || []).filter((c) => c.type === "text").map((c) => c.text).join("");
  let data;
  try { data = JSON.parse(json); } catch { throw new Error("Jawaban AI tidak bisa dibaca. Coba sekali lagi."); }
  if (!Array.isArray(data?.bagian)) throw new Error("Jawaban AI tidak sesuai format. Coba sekali lagi.");
  return { bagian: data.bagian, catatan_ai: data.catatan_ai || [], tidak_terbaca: [] };
}

const api = { bacaGemini, MODEL };
export default api;
