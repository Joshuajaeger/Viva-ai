import type { Application } from "../schema";

/** Applications that count towards the monthly job-search record. */
export const effortsIn = (applications: Application[], month: string) =>
  applications
    .filter((a) => a.status !== "saved" && a.date.startsWith(month + "-"))
    .sort((a, b) => a.date.localeCompare(b.date));

/** The record for a month is due on the 5th of the following month. */
export function dueDate(month: string): string {
  const [year = 0, m = 0] = month.split("-").map(Number);
  const nextYear = m === 12 ? year + 1 : year;
  const nextMonth = m === 12 ? 1 : m + 1;
  return `${nextYear}-${String(nextMonth).padStart(2, "0")}-05`;
}

/** Quotes every cell and neutralises spreadsheet formulas in user text. */
export function toCsv(rows: string[][]): string {
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
}
