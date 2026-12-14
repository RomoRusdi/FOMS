"use server";

import Gemini from "@/lib/wa/gemini.js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type BacaAIResult =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | { ok: true; hasil: any }
  | { ok: false; error: string };

/** Baca pesan WhatsApp dengan Gemini. Kunci hanya di server (env GEMINI_KEY). */
export async function bacaAI(teks: string): Promise<BacaAIResult> {
  if (!process.env.GEMINI_KEY) return { ok: false, error: "Bantuan AI belum diatur di server." };
  if (typeof teks !== "string" || !teks.trim() || teks.length > 50000) {
    return { ok: false, error: "Pesan kosong atau terlalu panjang." };
  }
  // Kuota Gemini milik kita: hanya untuk pengguna yang sudah masuk.
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return { ok: false, error: "Sesi habis. Silakan masuk lagi." };
  }
  try {
    return { ok: true, hasil: await Gemini.bacaGemini(teks.trim(), process.env.GEMINI_KEY) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "AI gagal membaca." };
  }
}
