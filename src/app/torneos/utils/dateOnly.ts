/**
 * Las fechas del torneo son solo-fecha ("YYYY-MM-DD"). `new Date("YYYY-MM-DD")`
 * las interpreta como medianoche UTC y en zonas al oeste de UTC muestra el día
 * anterior. Estas funciones las tratan siempre como día de calendario local.
 */

export function parseDateOnly(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDateOnly(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Fecha corta de la interfaz: "1 mar 2027". */
export function formatDateShort(value: string): string {
  return parseDateOnly(value).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
}
