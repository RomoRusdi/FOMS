"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { opReportSchema, type OpReportInput } from "@/lib/validators";

export type CreateOpResult =
  | { ok: true; demo: boolean; id: string }
  | { ok: false; error: string };

/* eslint-disable @typescript-eslint/no-explicit-any */
async function writeSections(
  supabase: any,
  reportId: string,
  input: OpReportInput,
): Promise<string | null> {
  for (const [si, s] of input.sections.entries()) {
    const { data: sec, error: secErr } = await supabase
      .from("op_report_sections")
      .insert({
        report_id: reportId,
        title: s.title,
        subtotal_label: s.subtotal_label,
        sort_order: si,
      })
      .select("id")
      .single();
    if (secErr || !sec) return secErr?.message ?? "Gagal menyimpan seksi";
    if (s.items.length) {
      const { error: itemErr } = await supabase.from("op_report_items").insert(
        s.items.map((it, ii) => ({
          section_id: sec.id,
          description: it.description,
          qty: it.qty,
          unit: it.unit,
          unit_price: it.unit_price,
          amount: it.amount,
          sort_order: ii,
        })),
      );
      if (itemErr) return itemErr.message;
    }
  }
  return null;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function createOpReport(
  input: OpReportInput,
): Promise<CreateOpResult> {
  const parsed = opReportSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const data = parsed.data;

  if (!isSupabaseConfigured) return { ok: true, demo: true, id: "demo" };

  const supabase = await createClient();
  const { data: rep, error } = await supabase
    .from("op_reports")
    .insert({
      company_name: data.company_name,
      period_label: data.period_label,
      title: data.title,
      notes: data.notes,
      status: data.status,
      teks: data.teks,
      data: data.data,
    })
    .select("id")
    .single();
  if (error || !rep) {
    return { ok: false, error: error?.message ?? "Gagal menyimpan laporan" };
  }

  const secErr = await writeSections(supabase, rep.id, data);
  if (secErr) return { ok: false, error: secErr };

  revalidatePath("/laporan");
  revalidatePath("/dashboard");
  return { ok: true, demo: false, id: rep.id };
}

export async function updateOpReport(
  id: string,
  input: OpReportInput,
): Promise<CreateOpResult> {
  const parsed = opReportSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const data = parsed.data;

  if (!isSupabaseConfigured) return { ok: true, demo: true, id };

  const supabase = await createClient();
  const { error: updErr } = await supabase
    .from("op_reports")
    .update({
      company_name: data.company_name,
      period_label: data.period_label,
      title: data.title,
      notes: data.notes,
      status: data.status,
      teks: data.teks,
      data: data.data,
    })
    .eq("id", id);
  if (updErr) return { ok: false, error: updErr.message };

  // Replace sections (cascade removes their items), then re-insert.
  const { error: delErr } = await supabase
    .from("op_report_sections")
    .delete()
    .eq("report_id", id);
  if (delErr) return { ok: false, error: delErr.message };

  const secErr = await writeSections(supabase, id, data);
  if (secErr) return { ok: false, error: secErr };

  revalidatePath("/laporan");
  revalidatePath(`/laporan/${id}`);
  revalidatePath("/dashboard");
  return { ok: true, demo: false, id };
}
