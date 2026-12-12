const LOCALE = "es-MX";

export const formatCurrency = (amount: number) =>
  amount.toLocaleString(LOCALE, { style: "currency", currency: "MXN" });

export const formatNumber = (value: number, maximumFractionDigits = 0) =>
  new Intl.NumberFormat(LOCALE, { maximumFractionDigits }).format(value);

export const formatDateToLocal = (dateStr?: string | null, locale: string = LOCALE) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const formatTime = (dateStr: string) =>
  new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit", hour12: false }).format(
    new Date(dateStr)
  );

export const formatWeekday = (dateStr: string) =>
  new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" }).format(
    new Date(`${dateStr.slice(0, 10)}T12:00:00`)
  );

/** Año y semana ISO de una fecha (la semana empieza en lunes). */
export function isoWeek(date: Date): { year: number; week: number } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { year: d.getUTCFullYear(), week };
}

/** Lunes de una semana ISO. */
export function mondayOfIsoWeek(year: number, week: number): Date {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - day + 1 + (week - 1) * 7);
  return new Date(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate());
}

/** Semana ISO desplazada `delta` semanas. */
export function shiftWeek(year: number, week: number, delta: number) {
  const monday = mondayOfIsoWeek(year, week);
  monday.setDate(monday.getDate() + delta * 7);
  return isoWeek(monday);
}

export const generatePagination = (currentPage: number, totalPages: number) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, "...", totalPages - 1, totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
};

export const formatNumberWithCommas = (num: number) => formatNumber(num);

/** Fecha local AAAA-MM-DD; sirve para comparar con scheduled_date (que viene en ISO). */
export function localDay(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
