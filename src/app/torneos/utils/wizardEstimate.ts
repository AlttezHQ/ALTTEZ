/**
 * Única fuente de los números y fechas que muestra el asistente "Crear torneo".
 * Función pura: partidos y rondas salen de `calculateTournamentMath`, la
 * capacidad semanal de `calculateSchedulingStats` y las semanas de
 * `estimateWeeks`. Todas las fechas son solo-día ("YYYY-MM-DD", ver dateOnly.ts).
 *
 * Modelo de calendario: la jornada N reúne la ronda N de cada categoría y ocupa
 * una semana de 7 días contada desde `fechaInicio`; si sus partidos no caben en
 * la capacidad semanal ocupa más semanas. Los partidos de una jornada se
 * reparten en orden (categoría por categoría) en los días activos de la semana.
 */

import {
  DEFAULT_GROUPS_PLUS_KNOCKOUT_CONFIG as DEFAULTS,
  generateGroups,
  generateRoundRobinFixtures,
} from "./competitionEngine";
import { generarFixture } from "./fixturesEngine";
import { formatDateOnly, parseDateOnly } from "./dateOnly";
import {
  calculateSchedulingStats,
  calculateTournamentMath,
  estimateProjectedEndDate,
  estimateWeeks,
  recommendStructure,
} from "./tournamentAlgorithms";

export type DateOnly = string;

export interface WizardHorario {
  dia: string;
  activo: boolean;
  inicio: string;
  fin: string;
}

/** Estructura de competencia de una categoría tal como la guarda el asistente. */
export interface WizardStructure {
  format?: string;
  groupsCount?: number;
  groupLegs?: number | string;
  qualifyPerGroup?: number;
  bestThirdsCount?: number;
  playoffLegs?: number | string;
  finalLegs?: number | string;
  /** Campo de estructuras importadas ("liguilla"). */
  vueltas?: number | string;
}

export interface WizardEstimateInput {
  categorias: readonly { id: string | number }[];
  /** Equipos por id de categoría; solo se usa su cantidad. */
  teams: Readonly<Record<string, readonly unknown[] | undefined>>;
  structures: Readonly<Record<string, WizardStructure | undefined>>;
  horarios: readonly WizardHorario[];
  numCanchas: number;
  duracionPartido: number;
  margenEntrePartidos: number;
  fechaInicio: DateOnly;
  fechaFin: DateOnly;
}

export interface PlayoffStructure {
  needsPreliminary: boolean;
  mainBracketSize: number;
  preliminaryMatches: number;
  teamsInPreliminary: number;
  directSeeds: number;
  initialRound: string;
}

/** Resultado de `calculateTournamentMath` para una categoría. */
export interface TournamentMath {
  groupStageMatches: number;
  playoffMatches: number;
  totalMatches: number;
  totalQualified: number;
  playoffStructure: PlayoffStructure | null;
  estimatedGroupRounds: number;
  estimatedPlayoffRounds: number;
  totalEstimatedRounds: number;
  matchesByRound: number[];
}

/** Estructura con todos los campos numéricos explícitos, como los lee el cálculo. */
export interface NormalizedStructure {
  format: string;
  groupsCount: number;
  groupLegs: number;
  qualifyPerGroup: number;
  bestThirdsCount: number;
  playoffLegs: number;
  finalLegs: number;
}

export interface CategoryEstimate {
  id: string | number;
  teamCount: number;
  structure: NormalizedStructure;
  /** Detalle de `calculateTournamentMath`; null con menos de 2 equipos. */
  math: TournamentMath | null;
  totalMatches: number;
  /** Partidos de la jornada i + 1: liga o grupos primero y luego eliminatoria. */
  matchesByRound: readonly number[];
  rounds: number;
}

export interface JornadaWindow {
  jornada: number;
  matches: number;
  weeks: number;
  /** Primer y último día de la jornada; null sin `fechaInicio`. */
  start: DateOnly | null;
  end: DateOnly | null;
}

interface WeekDay {
  dia: string;
  /** Posición del día dentro de una ventana de 7 días. */
  order: number;
  startMinutes: number;
  capacity: number;
}

export interface WizardEstimate {
  categories: readonly CategoryEstimate[];
  totalMatches: number;
  jornadas: number;
  jornadaMatches: readonly number[];
  windows: readonly JornadaWindow[];
  /** Partidos que caben en una semana con los horarios y canchas configurados. */
  weeklyCapacity: number;
  activeDaysCount: number;
  /** Infinity si no hay capacidad. */
  estimatedWeeks: number;
  startDate: DateOnly | null;
  /** Fecha del último partido; null sin partidos, sin capacidad o sin inicio. */
  projectedEndDate: DateOnly | null;
  /** Días del inicio al final proyectado, ambos incluidos. */
  durationDays: number;
  refereeStats: { maxSimultaneousNeeded: number };
  weekPlan: readonly WeekDay[];
  numCanchas: number;
  slotMinutes: number;
}

export interface MatchSlot {
  dia: string;
  fecha: DateOnly | null;
  /** "HH:MM". */
  inicio: string;
  /** Desde 1. */
  cancha: number;
}

// ── Fechas ────────────────────────────────────────────────────────────────────

const WEEKDAY_BY_PREFIX: Readonly<Record<string, number | undefined>> = {
  dom: 0, lun: 1, mar: 2, mie: 3, jue: 4, vie: 5, sab: 6,
};

/** Día de la semana (0 = domingo) de un nombre como "Sábado" o "Miércoles". */
function weekdayIndex(dia: string): number | null {
  const prefix = dia.normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 3).toLowerCase();
  return WEEKDAY_BY_PREFIX[prefix] ?? null;
}

function addDays(date: DateOnly, days: number): DateOnly {
  const next = parseDateOnly(date);
  next.setDate(next.getDate() + days);
  return formatDateOnly(next);
}

function daysFromWeekday(fromWeekday: number, dia: string): number | null {
  const target = weekdayIndex(dia);
  return target === null ? null : (target - fromWeekday + 7) % 7;
}

/**
 * Fecha real del día configurado `dia` dentro de la semana que empieza en
 * `windowStart`. Cada día de la semana aparece una vez en 7 días seguidos.
 */
export function dateForWeekday(windowStart: DateOnly, dia: string): DateOnly | null {
  const offset = daysFromWeekday(parseDateOnly(windowStart).getDay(), dia);
  return offset === null ? null : addDays(windowStart, offset);
}

function minutesOf(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatMinutes(total: number): string {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// ── Estructuras ───────────────────────────────────────────────────────────────

const positiveInt = (value: unknown, fallback: number): number => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : fallback;
};

const legsOf = (value: unknown, fallback: number): number => (value === "ida_vuelta" ? 2 : positiveInt(value, fallback));
const LEAGUE_FORMATS: Readonly<Record<string, true | undefined>> = { todos_contra_todos: true, liga: true, liguilla: true };

/**
 * Una categoría sin formato elegido todavía es la que el asistente recomienda
 * para su cantidad de equipos: es la tarjeta preseleccionada y la que se
 * configura al avanzar. Con formato elegido la estructura se respeta tal cual.
 */
export function effectiveStructure<T extends WizardStructure>(structure: T | undefined, teamCount: number): T {
  return structure?.format ? structure : { ...structure, ...recommendStructure(teamCount) } as T;
}

/**
 * Campos numéricos explícitos de la estructura efectiva; los que falte usan los
 * valores por defecto de "Grupos + fase final" (los mismos que muestra su panel
 * de configuración y que se guardan al crear).
 */
export function resolveStructure(structure: WizardStructure | undefined, teamCount: number): NormalizedStructure {
  const raw = effectiveStructure(structure, teamCount);
  return {
    format: LEAGUE_FORMATS[raw.format!] ? "todos_contra_todos" : raw.format!,
    groupsCount: positiveInt(raw.groupsCount, DEFAULTS.groupsCount),
    groupLegs: legsOf(raw.groupLegs ?? raw.vueltas, DEFAULTS.groupLegs),
    qualifyPerGroup: positiveInt(raw.qualifyPerGroup, DEFAULTS.qualifyPerGroup),
    bestThirdsCount: Math.max(0, Math.floor(Number(raw.bestThirdsCount ?? DEFAULTS.bestThirdsCount) || 0)),
    playoffLegs: legsOf(raw.playoffLegs, DEFAULTS.playoffLegs),
    finalLegs: legsOf(raw.finalLegs, DEFAULTS.finalLegs),
  };
}

/** Cálculo de una categoría: lo usan el resumen, los pasos del asistente y las tarjetas de formato. */
export function estimateCategory(id: string | number, teamCount: number, rawStructure?: WizardStructure): CategoryEstimate {
  const structure = resolveStructure(rawStructure, teamCount);
  if (teamCount < 2) return { id, teamCount, structure, math: null, totalMatches: 0, matchesByRound: [], rounds: 0 };
  const math: TournamentMath = calculateTournamentMath(structure, teamCount);
  return {
    id,
    teamCount,
    structure,
    math,
    totalMatches: math.totalMatches,
    matchesByRound: math.matchesByRound,
    rounds: math.totalEstimatedRounds,
  };
}

// ── Estimación ────────────────────────────────────────────────────────────────

export function estimateWizard(input: WizardEstimateInput): WizardEstimate {
  const categories = input.categorias.map(cat =>
    estimateCategory(cat.id, input.teams[cat.id]?.length ?? 0, input.structures[cat.id])
  );
  const totalMatches = categories.reduce((sum, cat) => sum + cat.totalMatches, 0);
  const jornadas = Math.max(0, ...categories.map(cat => cat.rounds));
  const jornadaMatches = Array.from({ length: jornadas }, (_, round) =>
    categories.reduce((sum, cat) => sum + (cat.matchesByRound[round] ?? 0), 0)
  );

  const numCanchas = Math.max(1, input.numCanchas || 1);
  const slotMinutes = (input.duracionPartido || 60) + (input.margenEntrePartidos || 0);
  const capacity = calculateSchedulingStats(input.horarios, numCanchas, input.duracionPartido, input.margenEntrePartidos);
  const { weeksPerJornada, estimatedWeeks } = estimateWeeks(jornadaMatches, capacity.weeklyCapacity);

  const startDate = input.fechaInicio || null;
  const startWeekday = startDate ? parseDateOnly(startDate).getDay() : 1;
  const weekPlan: WeekDay[] = [];
  for (const h of input.horarios) {
    const order = h.activo ? daysFromWeekday(startWeekday, h.dia) : null;
    if (order === null) continue;
    const startMinutes = minutesOf(h.inicio);
    const slots = Math.floor((minutesOf(h.fin) - startMinutes) / slotMinutes);
    if (slots > 0) weekPlan.push({ dia: h.dia, order, startMinutes, capacity: slots * numCanchas });
  }
  weekPlan.sort((a, b) => a.order - b.order);

  let weekCursor = 0;
  const windows = jornadaMatches.map((matches, index): JornadaWindow => {
    const weeks = weeksPerJornada[index];
    const start = estimateProjectedEndDate(startDate, weekCursor);
    const nextStart = estimateProjectedEndDate(startDate, weekCursor + weeks);
    weekCursor += weeks;
    return { jornada: index + 1, matches, weeks, start, end: nextStart && addDays(nextStart, -1) };
  });

  const estimate: WizardEstimate = {
    categories,
    totalMatches,
    jornadas,
    jornadaMatches,
    windows,
    weeklyCapacity: capacity.weeklyCapacity,
    activeDaysCount: capacity.activeDaysCount,
    estimatedWeeks,
    startDate,
    projectedEndDate: null,
    durationDays: 0,
    refereeStats: capacity.refereeStats,
    weekPlan,
    numCanchas,
    slotMinutes,
  };

  const lastMatch = jornadas > 0 ? slotInJornada(estimate, jornadas, jornadaMatches[jornadas - 1] - 1) : null;
  const projectedEndDate = lastMatch?.fecha ?? null;
  const durationDays = startDate && projectedEndDate
    ? Math.round((parseDateOnly(projectedEndDate).getTime() - parseDateOnly(startDate).getTime()) / 86_400_000) + 1
    : 0;
  return { ...estimate, projectedEndDate, durationDays };
}

/**
 * Día, hora, cancha y fecha real del partido número `index` (desde 0) de una
 * jornada (desde 1), contando todos los partidos de la jornada en orden. Null
 * si no hay capacidad o el índice no cabe en la jornada.
 */
export function slotInJornada(estimate: WizardEstimate, jornada: number, index: number): MatchSlot | null {
  const window = estimate.windows[jornada - 1];
  const { weeklyCapacity, numCanchas } = estimate;
  if (!window || weeklyCapacity <= 0 || index < 0 || index >= window.matches) return null;

  const weekOffset = Math.floor(index / weeklyCapacity);
  let remaining = index % weeklyCapacity;
  for (const day of estimate.weekPlan) {
    if (remaining >= day.capacity) {
      remaining -= day.capacity;
      continue;
    }
    const weekStart = window.start && addDays(window.start, weekOffset * 7);
    return {
      dia: day.dia,
      fecha: weekStart && dateForWeekday(weekStart, day.dia),
      inicio: formatMinutes(day.startMinutes + Math.floor(remaining / numCanchas) * estimate.slotMinutes),
      cancha: (remaining % numCanchas) + 1,
    };
  }
  return null;
}

/** Como `slotInJornada` para el partido `matchIndex` de una categoría de la jornada. */
export function slotForMatch(estimate: WizardEstimate, jornada: number, categoryIndex: number, matchIndex: number): MatchSlot | null {
  const before = estimate.categories
    .slice(0, categoryIndex)
    .reduce((sum, cat) => sum + (cat.matchesByRound[jornada - 1] ?? 0), 0);
  return slotInJornada(estimate, jornada, before + matchIndex);
}

// ── Enfrentamientos ───────────────────────────────────────────────────────────

export interface PreviewMatch<T> {
  home: T;
  away: T;
}

/**
 * Partidos de la primera ronda del mismo bracket que crea `generarFixture`
 * (siembra, byes e ida y vuelta incluidos); los byes no son partidos.
 */
function firstKnockoutRound<T>(config: NormalizedStructure, teams: readonly T[]): PreviewMatch<T>[] {
  const bracket = generarFixture(
    { id: "preview", formato: "eliminacion", playoffLegs: config.playoffLegs, finalLegs: config.finalLegs },
    teams.map((_, index) => ({ id: index }))
  ) as { ronda: number; legNumber: number; equipoLocalId: number | null; equipoVisitaId: number | null }[];
  return bracket.flatMap(match =>
    match.ronda === 1 && match.legNumber === 1 && match.equipoLocalId !== null && match.equipoVisitaId !== null
      ? [{ home: teams[match.equipoLocalId], away: teams[match.equipoVisitaId] }]
      : []
  );
}

export interface PreviewGroup<T> {
  label: string;
  teams: T[];
}

/** Equipo con el id que esperan `generateGroups` y `generateRoundRobinFixtures`: su posición. */
interface IndexedTeam<T> {
  id: number;
  team: T;
}

interface IndexedGroup<T> {
  label: string;
  teams: IndexedTeam<T>[];
}

/**
 * Grupos de "Grupos + fase final" con el mismo `generateGroups` de la generación
 * real. `auto_random` y `manual` se muestran como serpentina porque el orden
 * final no se conoce de antemano. Vacío si no hay equipos para todos los grupos.
 */
function groupsOf<T>(config: NormalizedStructure, teams: readonly T[]): IndexedGroup<T>[] {
  const indexed: IndexedTeam<T>[] = teams.map((team, id) => ({ id, team }));
  return generateGroups(indexed, { groupsCount: config.groupsCount, assignmentMethod: "auto_serpentina" });
}

/**
 * Grupos que verá la categoría: con "Grupos + fase final" los mismos que la
 * generación real (serpentina); con cualquier otro formato un único grupo "A"
 * con todos los equipos.
 */
export function previewGroups<T>(structure: WizardStructure | undefined, teams: readonly T[]): PreviewGroup<T>[] {
  const config = resolveStructure(structure, teams.length);
  if (config.format !== "grupos_playoffs") return [{ label: "A", teams: [...teams] }];
  if (teams.length < 2) return [];
  return groupsOf(config, teams).map(group => ({ label: group.label, teams: group.teams.map(entry => entry.team) }));
}

/**
 * Enfrentamientos conocidos de una categoría, jornada por jornada. Con
 * "Grupos + fase final" usa los mismos `generateGroups` y
 * `generateRoundRobinFixtures` que la generación real, de modo que grupos y
 * cruces coinciden con los que se crearán. Una liga usa el método del círculo
 * de `generarFixture`; en eliminación directa solo aparece la primera ronda.
 * Las rondas de eliminatoria que dependen de resultados no aparecen: la
 * jornada i + 1 sin entrada aún no tiene cruces.
 */
export function previewFixture<T>(structure: WizardStructure | undefined, teams: readonly T[]): PreviewMatch<T>[][] {
  if (teams.length < 2) return [];
  const config = resolveStructure(structure, teams.length);
  if (config.format === "eliminacion") return [firstKnockoutRound(config, teams)];

  const rounds: PreviewMatch<T>[][] = [];
  if (config.format === "grupos_playoffs") {
    const groups = groupsOf(config, teams);
    for (const match of generateRoundRobinFixtures(groups, { groupLegs: config.groupLegs }) as {
      ronda: number;
      equipoLocalId: number;
      equipoVisitaId: number;
    }[]) {
      (rounds[match.ronda - 1] ??= []).push({ home: teams[match.equipoLocalId], away: teams[match.equipoVisitaId] });
    }
    return rounds;
  }

  const fixture = generarFixture(
    { id: "preview", formato: "todos_contra_todos", vueltas: config.groupLegs },
    teams.map((_, index) => ({ id: index, nombre: "" }))
  ) as { ronda: number; equipoLocalId: number; equipoVisitaId: number }[];
  for (const match of fixture) {
    (rounds[match.ronda - 1] ??= []).push({ home: teams[match.equipoLocalId], away: teams[match.equipoVisitaId] });
  }
  return rounds;
}
