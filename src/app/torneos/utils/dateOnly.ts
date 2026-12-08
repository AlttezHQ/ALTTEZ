/**
 * Las fechas del torneo son solo-fecha ("YYYY-MM-DD"). `new Date("YYYY-MM-DD")`
 * las interpreta como medianoche UTC y en zonas al oeste de UTC muestra el día
 * anterior. Estas funciones las tratan siempre como día de calendario local.
 */

export function parseDateOnly(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  // new Date(año, ...) toma los años 0 a 99 como 1900 a 1999: un campo de fecha a medio teclear ("0002-03-06") se reescribiría.
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day);
  return date;
}

export function formatDateOnly(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Calendar day of a stored date: "YYYY-MM-DD" or an ISO timestamp (timestamptz columns), read as written with no timezone shift. */
const DATE_PART = /^(\d{4}-\d{2}-\d{2})(?:[T ]|$)/;

export function toDateOnly(value: string | null | undefined): string | null {
  return value?.match(DATE_PART)?.[1] ?? null;
}

export function isRealDateOnly(value: string): boolean {
  return formatDateOnly(parseDateOnly(value)) === value;
}

/** Fecha corta de la interfaz: "1 mar 2027". */
export function formatDateShort(value: string): string {
  return parseDateOnly(value).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
}
