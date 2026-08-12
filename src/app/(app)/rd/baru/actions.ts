"use server";

import { revalidatePath } from "next/cache";
import { getNextRdNumber } from "@/lib/data/rd-forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { rdFormSchema, type RdFormInput } from "@/lib/validators";

export type CreateRdResult =
  | { ok: true; demo: boolean; number: string; id: string }
  | { ok: false; error: string };

export type UpdateRdResult =
  | { ok: true; demo: boolean; id: string }
  | { ok: false; error: string };

/** Map validated line inputs to DB rows (variance_hours is generated — omit it). */
function toLineRows(formId: string, input: RdFormInput) {
  return input.lines.map((l, i) => ({
    form_id: formId,
    section: l.section,
    sort_order: l.sort_order ?? i,
    estimated_commence: l.estimated_commence || null,
    actual_commence: l.actual_commence || null,
    cargo_owner: l.cargo_owner,
    party_in_charge: l.party_in_charge,
    contact_person: l.contact_person,
    contact_phone: l.contact_phone,
    contact_email: l.contact_email,
    qty: l.qty,
    qty_unit: l.qty_unit,
    driver_cbu: l.driver_cbu,
    operator_hh: l.operator_hh,
    yard_men: l.yard_men,
    mechanical_equipment: l.mechanical_equipment,
    std_hours: l.std_hours,
    realisation_hours: l.realisation_hours,
  }));
}

function toFormRow(input: RdFormInput) {
  return {
    form_type: input.form_type,
    receiving_info_from: input.receiving_info_from,
    receiving_info_at: input.receiving_info_at || null,
    delivery_info_from: input.delivery_info_from,
    delivery_info_at: input.delivery_info_at || null,
    status: input.status,
    notes: input.notes,
  };
}

export async function createRdForm(input: RdFormInput): Promise<CreateRdResult> {
  const parsed = rdFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const data = parsed.data;
  const number = await getNextRdNumber(new Date());

  if (!isSupabaseConfigured) {
    return { ok: true, demo: true, number, id: "demo" };
  }

  const supabase = await createClient();
  const { data: formRow, error } = await supabase
    .from("rd_forms")
    .insert({ form_number: number, ...toFormRow(data) })
    .select("id")
    .single();
  if (error || !formRow) {
    return { ok: false, error: error?.message ?? "Gagal menyimpan form" };
  }

  const { error: lineErr } = await supabase
    .from("rd_form_lines")
    .insert(toLineRows(formRow.id, data));
  if (lineErr) return { ok: false, error: lineErr.message };

  revalidatePath("/rd");
  revalidatePath("/dashboard");
  return { ok: true, demo: false, number, id: formRow.id };
}

export async function updateRdForm(
  id: string,
  input: RdFormInput,
): Promise<UpdateRdResult> {
  const parsed = rdFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const data = parsed.data;

  if (!isSupabaseConfigured) {
    return { ok: true, demo: true, id };
  }

  const supabase = await createClient();
  const { error: updErr } = await supabase
    .from("rd_forms")
    .update(toFormRow(data))
    .eq("id", id);
  if (updErr) return { ok: false, error: updErr.message };

  // Replace lines wholesale (simplest correct sync for v1).
  const { error: delErr } = await supabase
    .from("rd_form_lines")
    .delete()
    .eq("form_id", id);
  if (delErr) return { ok: false, error: delErr.message };

  const { error: insErr } = await supabase
    .from("rd_form_lines")
    .insert(toLineRows(id, data));
  if (insErr) return { ok: false, error: insErr.message };

  revalidatePath("/rd");
  revalidatePath(`/rd/${id}`);
  revalidatePath("/dashboard");
  return { ok: true, demo: false, id };
}
