/**
 * Nomor R/D Form — "RD/{seq3}/{roman}/{yy}" → "RD/007/VIII/26".
 * Reuses the shared token engine from receipt-number.ts (no logic duplication).
 */
import { formatNumberPattern } from "./receipt-number";

export const DEFAULT_RD_PATTERN = "RD/{seq3}/{roman}/{yy}";

export function formatRdNumber(
  seq: number,
  date: string | Date = new Date(),
  pattern: string = DEFAULT_RD_PATTERN,
): string {
  return formatNumberPattern(seq, date, pattern);
}
