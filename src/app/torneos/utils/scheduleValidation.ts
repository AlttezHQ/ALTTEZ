import { parseDateOnly } from "./dateOnly";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

/** Solo valida el orden: una fecha vacía no es un error aquí, quien la exige es el formulario. El mismo día de inicio y fin es válido. */
export function dateRangeError(inicio: string | null | undefined, fin: string | null | undefined): string | null {
  if (!inicio || !fin) return null;
  const start = parseDateOnly(inicio).getTime();
  const end = parseDateOnly(fin).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return "Las fechas no son válidas.";
  return end < start ? "La fecha de fin debe ser posterior a la fecha de inicio." : null;
}

export function timeRangeError(inicio: unknown, fin: unknown): string | null {
  if (typeof inicio !== "string" || typeof fin !== "string" || !TIME_PATTERN.test(inicio) || !TIME_PATTERN.test(fin)) {
    return "Elige la hora de inicio y la de fin.";
  }
  return toMinutes(fin) > toMinutes(inicio) ? null : "La hora de fin debe ser posterior a la hora de inicio.";
}

export function matchDurationError(minutes: unknown): string | null {
  return typeof minutes === "number" && Number.isInteger(minutes) && minutes > 0
    ? null
    : "La duración del partido debe ser un número entero de minutos mayor que 0.";
}
