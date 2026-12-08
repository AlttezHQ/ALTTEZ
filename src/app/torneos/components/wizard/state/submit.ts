import { activeScheduleDays, windowForWeekday, weekdayIndex, type DaySchedule, type ScheduleWindows } from "../../../utils/scheduleWindows";
import type { WizardHorario } from "../../../utils/wizardEstimate";
import { isGeneratedGroupLabel } from "../../../utils/competitionEngine";
import { pickRules, teamCategoryResolver } from "./categories";
import type { CategoryStructure, StructureMap, TeamMap, WizardCategory, WizardData, WizardInitialData } from "./types";

export interface CreatedTournament {
  id: string;
  slug: string;
  nombre: string;
}

/** Lo que el asistente necesita del store de Torneos; en las pruebas se sustituye por un doble. */
export interface SchedulingConfigPatch {
  diasDisponibles: number[];
  horaInicio: string;
  horaFin: string;
  duracionMin: number;
  margenMin: number;
  horariosPorDia: DaySchedule[];
}

export interface TorneosStorePort {
  crearTorneo(data: WizardData): Promise<CreatedTournament>;
  agregarSede(torneoId: string, sede: { nombre: string }): Promise<unknown>;
  agregarArbitro(torneoId: string, arbitro: { nombre: string }): Promise<unknown>;
  eliminarArbitro?(id: string | number): Promise<unknown>;
  agregarCategorias(torneoId: string, categorias: Record<string, unknown>[]): Promise<unknown>;
  agregarMuchosEquipos(torneoId: string, equipos: Record<string, unknown>[]): Promise<unknown>;
  actualizarTorneo(torneoId: string, data: WizardData | { publicado: false; estado: "borrador" }): Promise<unknown>;
  actualizarSchedulingConfig(torneoId: string, config: SchedulingConfigPatch): Promise<unknown>;
  publicarTorneo(torneoId: string): Promise<unknown>;
  eliminarCategoria?(torneoId: string, id: string | number): Promise<unknown>;
  actualizarCategoria?(torneoId: string, id: string | number, payload: Record<string, unknown>): Promise<unknown>;
  eliminarEquipo?(id: string): Promise<unknown>;
  actualizarEquipo?(id: string, payload: Record<string, unknown>): Promise<unknown>;
  agregarEquipo?(torneoId: string, payload: Record<string, unknown>): Promise<unknown>;
  partidos: { equipoLocalId?: unknown; equipoVisitaId?: unknown; arbitroId?: unknown }[];
}

export interface SubmitInput {
  data: WizardData;
  structures: StructureMap;
  teams: TeamMap;
}

/** Categoría con la estructura completa que guarda el store. */
export function buildCategoryPayload(category: WizardCategory, structure: CategoryStructure | undefined, defaultFormat: string) {
  const s = structure || {};
  return {
    nombre: category.nombre,
    teams: category.teams || 0,
    format: s.format || defaultFormat || "todos_contra_todos",
    fases: s.fases || "ida",
    vueltas: s.vueltas || 1,
    grupos: s.groupsCount || s.grupos || 2,
    cpg: s.qualifyPerGroup || s.cpg || 2,
    faseFinal: s.faseFinal || "final",
    desempate: s.desempate || "goal_diff",
    groupsCount: s.groupsCount,
    groupLegs: s.groupLegs,
    qualifyPerGroup: s.qualifyPerGroup,
    playoffLegs: s.playoffLegs,
    finalLegs: s.finalLegs,
    ...pickRules(s),
  };
}

const categoryName = (data: WizardData, id: string) => data.categorias.find(category => String(category.id) === id)?.nombre || "General";

export function buildSchedulingConfig(data: WizardData): SchedulingConfigPatch {
  const days = activeScheduleDays(data.horarios);
  return {
    diasDisponibles: days.map(day => day.weekday),
    horaInicio: days.length ? days.map(day => day.inicio).sort()[0] : "10:00",
    horaFin: days.length ? days.map(day => day.fin).sort().at(-1) ?? "22:00" : "22:00",
    duracionMin: data.duracionPartido,
    margenMin: data.margenEntrePartidos,
    horariosPorDia: days.map(day => ({ dia: day.weekday, inicio: day.inicio, fin: day.fin })),
  };
}

/** Inverse of `buildSchedulingConfig` for the weekly rows: each row of `base` becomes active with its day's saved window, or inactive when that day is not played. */
export function horariosFromConfig(config: ScheduleWindows, base: readonly WizardHorario[]): WizardHorario[] {
  return base.map(row => {
    const weekday = weekdayIndex(row.dia);
    const window = weekday === null ? null : windowForWeekday(config, weekday);
    return window ? { ...row, activo: true, ...window } : { ...row, activo: false };
  });
}

export async function publishTournament(store: TorneosStorePort, id: string): Promise<void> {
  await store.publicarTorneo(id);
}

export async function unpublishTournament(store: TorneosStorePort, id: string): Promise<void> {
  await store.actualizarTorneo(id, { publicado: false, estado: "borrador" });
}

/** Un equipo con id de texto ya existe en la base de datos; los nuevos llevan id numérico. */
export const isStoredTeam = (team: { id: string | number }): boolean => typeof team.id === "string";

/** Un equipo con partidos no se puede borrar: solo retirar. */
export function teamHasMatches(store: Pick<TorneosStorePort, "partidos">, team: { id: string | number }): boolean {
  return store.partidos.some(match => match.equipoLocalId === team.id || match.equipoVisitaId === team.id);
}

/** Crea el torneo, su sede, sus categorías y sus equipos. */
export async function createTournament(store: TorneosStorePort, { data, structures, teams }: SubmitInput): Promise<CreatedTournament> {
  const tournament = await store.crearTorneo(data);
  await store.actualizarSchedulingConfig(tournament.id, buildSchedulingConfig(data));

  if (data.sedePrincipal) await store.agregarSede(tournament.id, { nombre: data.sedePrincipal });

  await store.agregarCategorias(
    tournament.id,
    data.categorias.map(category => ({ id: category.id, ...buildCategoryPayload(category, structures[String(category.id)], data.formato) })),
  );

  for (const referee of data.arbitros) await store.agregarArbitro(tournament.id, { nombre: referee.name });

  const flatTeams: Record<string, unknown>[] = [];
  for (const [catId, list] of Object.entries(teams)) {
    const grupo = categoryName(data, catId);
    list.forEach(team => flatTeams.push({ nombre: team.name, delegado: team.delegate, grupo, jugadores: [] }));
  }
  if (flatTeams.length > 0) await store.agregarMuchosEquipos(tournament.id, flatTeams);

  return tournament;
}

export class SubmitRejectedError extends Error {}

/** Sincroniza un torneo existente con lo que quedó en el asistente. */
export async function updateTournament(store: TorneosStorePort, initial: WizardInitialData & { id: string }, { data, structures, teams }: SubmitInput): Promise<void> {
  const tournamentId = initial.id;
  const storedReferees = initial.arbitros || [];
  const removedReferees = storedReferees.filter(stored => !data.arbitros.some(referee => referee.id === stored.id));
  const assigned = removedReferees.filter(referee => store.partidos.some(match => match.arbitroId === referee.id));
  if (assigned.length > 0) {
    throw new SubmitRejectedError(`No se puede quitar a ${assigned.map(referee => referee.name).join(", ")}: tiene partidos asignados. Reasigna esos partidos antes de quitarlo.`);
  }

  await store.actualizarTorneo(tournamentId, data);
  await store.actualizarSchedulingConfig(tournamentId, buildSchedulingConfig(data));

  const storedCategories = initial.categorias || [];
  for (const stored of storedCategories) {
    if (!data.categorias.some(category => category.id === stored.id)) await store.eliminarCategoria?.(tournamentId, stored.id);
  }

  const newCategories: Record<string, unknown>[] = [];
  for (const category of data.categorias) {
    const payload = buildCategoryPayload(category, structures[String(category.id)], data.formato);
    if (storedCategories.some(stored => stored.id === category.id)) await store.actualizarCategoria?.(tournamentId, category.id, payload);
    else newCategories.push({ id: category.id, ...payload });
  }
  if (newCategories.length > 0 && store.agregarCategorias) await store.agregarCategorias(tournamentId, newCategories);

  for (const stored of removedReferees) await store.eliminarArbitro?.(stored.id);
  for (const referee of data.arbitros) {
    if (!storedReferees.some(stored => stored.id === referee.id)) await store.agregarArbitro(tournamentId, { nombre: referee.name });
  }

  const flatTeams = Object.values(teams).flat();
  for (const stored of initial.equipos || []) {
    if (!flatTeams.some(team => team.id === stored.id)) await store.eliminarEquipo?.(stored.id);
  }

  const storedCategoryOf = teamCategoryResolver(initial);
  const storedTeams = new Map((initial.equipos || []).map(stored => [stored.id, stored]));
  for (const [catId, list] of Object.entries(teams)) {
    const grupo = categoryName(data, catId);
    for (const team of list) {
      if (isStoredTeam(team)) {
        const stored = storedTeams.get(String(team.id));
        const keepsGroupLetter = stored && isGeneratedGroupLabel(stored.grupo) && storedCategoryOf(stored) === catId;
        await store.actualizarEquipo?.(String(team.id), {
          nombre: team.name,
          delegado: team.delegate,
          ...(keepsGroupLetter ? {} : { grupo }),
          estado: team.estado || "activo",
        });
      } else {
        await store.agregarEquipo?.(tournamentId, { nombre: team.name, delegado: team.delegate, grupo, jugadores: [], estado: "activo" });
      }
    }
  }
}
export type CalendarSubmitResult =
  | { type: "created"; created: CreatedTournament }
  | { type: "updated" };

export async function submitAtCalendar(
  store: TorneosStorePort,
  input: SubmitInput,
  initial: (WizardInitialData & { id?: string }) | null,
  onFinish?: () => void,
): Promise<CalendarSubmitResult> {
  if (initial?.id) {
    await updateTournament(store, { ...initial, id: initial.id }, input);
    onFinish?.();
    return { type: "updated" };
  }
  return { type: "created", created: await createTournament(store, input) };
}
