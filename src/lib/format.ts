/**
 * Every date shown in the app is formatted in this locale and time zone —
 * never the runtime's default. The server runs in UTC and the browser in
 * the user's zone; without a fixed zone the server HTML and the client
 * render show different text and React hydration fails (error #418).
 */
export const APP_LOCALE = "pt-BR";
export const APP_TIME_ZONE = "America/Sao_Paulo";

const dateFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  dateStyle: "short",
  timeZone: APP_TIME_ZONE,
});
const dateTimeFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: APP_TIME_ZONE,
});
const monthFmt = new Intl.DateTimeFormat(APP_LOCALE, {
  month: "short",
  year: "2-digit",
  timeZone: APP_TIME_ZONE,
});
const dayKeyFmt = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: APP_TIME_ZONE,
});
const relativeFmt = new Intl.RelativeTimeFormat(APP_LOCALE, { numeric: "auto" });

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return dateFmt.format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return dateTimeFmt.format(new Date(date));
}

export function formatMonth(date: Date): string {
  return monthFmt.format(date).replace(".", "");
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Calendar day of `date` in APP_TIME_ZONE, as "2026-08-10". */
function dayKey(date: Date | string): string {
  const parts = dayKeyFmt.formatToParts(new Date(date));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function daysSince(date: Date | string): number {
  const ms = Date.now() - new Date(date).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

/** O dia (no fuso do app) da data já passou (ex.: próxima ação atrasada). */
export function isPastDay(date: Date | string): boolean {
  return dayKey(date) < dayKey(new Date());
}

export function relativeTime(date: Date | string): string {
  const diffMs = new Date(date).getTime() - Date.now();
  const diffMin = Math.round(diffMs / 60_000);
  if (Math.abs(diffMin) < 60) return relativeFmt.format(diffMin, "minute");
  const diffH = Math.round(diffMin / 60);
  if (Math.abs(diffH) < 24) return relativeFmt.format(diffH, "hour");
  const diffD = Math.round(diffH / 24);
  if (Math.abs(diffD) < 30) return relativeFmt.format(diffD, "day");
  const diffMo = Math.round(diffD / 30);
  return relativeFmt.format(diffMo, "month");
}

/** Converte "2026-08-10" (input date) em Date local ao meio-dia (evita fuso). */
export function dateFromInput(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

/** Início do dia local de "2026-08-10" (00:00:00.000) — limite inferior de filtros. */
export function startOfDayFromInput(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

/** Fim do dia local de "2026-08-10" (23:59:59.999) — limite superior de filtros. */
export function endOfDayFromInput(value: string): Date {
  return new Date(`${value}T23:59:59.999`);
}

/** Converte Date em valor para <input type="date"> (dia no fuso do app). */
export function dateToInput(date: Date | string | null | undefined): string {
  if (!date) return "";
  return dayKey(date);
}
