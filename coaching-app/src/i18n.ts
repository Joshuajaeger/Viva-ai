import { useData } from "./store";

/** Both languages are required at every call site. German is Swiss German spelling (no ß). */
export function useL() {
  const lang = useData().settings.lang;
  return (de: string, en: string) => (lang === "de" ? de : en);
}
export type L = ReturnType<typeof useL>;

export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso);
  if (!m) return iso;
  return m[3] ? `${m[3]}.${m[2]}.${m[1]}` : `${m[2]}/${m[1]}`;
}

export const formatChf = (value: number) =>
  new Intl.NumberFormat("de-CH", { style: "currency", currency: "CHF", maximumFractionDigits: 0 }).format(value);

/** Local calendar date; toISOString() would shift the day around midnight in Switzerland. */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
