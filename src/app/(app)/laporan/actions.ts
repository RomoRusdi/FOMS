"use server";

import { revalidatePath } from "next/cache";
import { getOpReportById } from "@/lib/data/op-reports";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { OpReport } from "@/lib/types";

/** Fetch a full report (+sections+items) on demand — for list-row Excel export. */
export async function fetchOpReportForExcel(id: string): Promise<OpReport | null> {
  return getOpReportById(id);
}

export type DeleteOpResult =
  | { ok: true; demo: boolean }
  | { ok: false; error: string };

export async function deleteOpReport(id: string): Promise<DeleteOpResult> {
  if (!isSupabaseConfigured) return { ok: true, demo: true };

  const supabase = await createClient();
  // sections + items cascade via FK on delete.
  const { error } = await supabase.from("op_reports").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/laporan");
  revalidatePath("/dashboard");
  return { ok: true, demo: false };
}
