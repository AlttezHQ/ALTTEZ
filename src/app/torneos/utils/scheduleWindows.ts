import type { WizardHorario } from "./wizardEstimate";

/** Un día de juego activo del asistente, con su número de día de la semana (0 = domingo). */
export interface DayWindow {
  weekday: number;
  dia: string;
  inicio: string;
  fin: string;
}

/** Horario de un día tal como se guarda en `schedulingConfig.horariosPorDia`. */
export interface DaySchedule {
  dia: number;
  inicio: string;
  fin: string;
}

export interface ScheduleWindows {
  diasDisponibles?: readonly number[];
  horaInicio?: string;
  horaFin?: string;
  horariosPorDia?: readonly DaySchedule[];
}

/** What the scheduler uses for a tournament with no stored `schedulingConfig`, and what the wizard shows when reopening one. */
export const DEFAULT_SCHEDULING_CONFIG = {
  diasDisponibles: [6, 0],
  horaInicio: "10:00",
  horaFin: "22:00",
  duracionMin: 90,
  margenMin: 0,
  descansoDias: 2,
  maxPartidosDia: 3,
} as const satisfies ScheduleWindows & { duracionMin: number; margenMin: number; descansoDias: number; maxPartidosDia: number };

const WEEKDAY_BY_PREFIX: Readonly<Record<string, number | undefined>> = {
  dom: 0, lun: 1, mar: 2, mie: 3, jue: 4, vie: 5, sab: 6,
};

/** Día de la semana (0 = domingo) de un nombre como "Sábado" o "Miércoles". */
export function weekdayIndex(dia: string): number | null {
  const prefix = dia.normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 3).toLowerCase();
  return WEEKDAY_BY_PREFIX[prefix] ?? null;
}

/** Fuente única de los días y horas de juego del asistente: la vista previa y `buildSchedulingConfig` salen de aquí. */
export function activeScheduleDays(horarios: readonly WizardHorario[]): DayWindow[] {
  return horarios.flatMap(day => {
    const weekday = day.activo ? weekdayIndex(day.dia) : null;
    return weekday === null ? [] : [{ weekday, dia: day.dia, inicio: day.inicio, fin: day.fin }];
  });
}

/** Ventana de juego de un día de la semana; null si ese día no se juega. Sin horarios por día usa la ventana global. */
export function windowForWeekday(config: ScheduleWindows, weekday: number): { inicio: string; fin: string } | null {
  if (config.horariosPorDia) {
    const day = config.horariosPorDia.find(item => item.dia === weekday);
    return day ? { inicio: day.inicio, fin: day.fin } : null;
  }
  return config.diasDisponibles?.includes(weekday) && config.horaInicio && config.horaFin
    ? { inicio: config.horaInicio, fin: config.horaFin }
    : null;
}

/** Minutos que ocupa un partido en la cancha: su duración más el margen hasta el siguiente. */
export function slotMinutes(duracion: number, margen?: number): number {
  return duracion + Math.max(0, Number(margen) || 0);
}

/** Kickoffs that fit in a window: the last match must end by closing time; the margin only separates one kickoff from the next. */
export function kickoffsInWindow(windowMinutes: number, duracion: number, margen?: number): number {
  return windowMinutes < duracion ? 0 : Math.floor((windowMinutes - duracion) / slotMinutes(duracion, margen)) + 1;
}
