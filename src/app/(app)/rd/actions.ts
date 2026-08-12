"use server";

import { revalidatePath } from "next/cache";
import { getRdFormById } from "@/lib/data/rd-forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { RdForm } from "@/lib/types";

/** Fetch a full form (+lines) on demand — used by list-row PDF/share actions. */
export async function fetchRdFormForPdf(id: string): Promise<RdForm | null> {
  return getRdFormById(id);
}

export type DeleteRdResult =
  | { ok: true; demo: boolean }
  | { ok: false; error: string };

export async function deleteRdForm(id: string): Promise<DeleteRdResult> {
  if (!isSupabaseConfigured) {
    // DEMO mode: nothing to delete from.
    return { ok: true, demo: true };
  }

  const supabase = await createClient();
  // rd_form_lines cascade via FK on delete.
  const { error } = await supabase.from("rd_forms").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/rd");
  revalidatePath("/dashboard");
  return { ok: true, demo: false };
}
