import type { CategoryStructure, StructureMap, TeamMap, WizardCategory, WizardData, WizardInitialData } from "./types";

/** Lo que el asistente necesita del store de Torneos; en las pruebas se sustituye por un doble. */
export interface TorneosStorePort {
  crearTorneo(data: WizardData): Promise<{ id: string }>;
  agregarSede(torneoId: string, sede: { nombre: string }): Promise<unknown>;
  agregarCategorias(torneoId: string, categorias: Record<string, unknown>[]): Promise<unknown>;
  agregarMuchosEquipos(torneoId: string, equipos: Record<string, unknown>[]): Promise<unknown>;
  actualizarTorneo(torneoId: string, data: WizardData): Promise<unknown>;
  eliminarCategoria?(id: string | number): Promise<unknown>;
  actualizarCategoria?(id: string | number, payload: Record<string, unknown>): Promise<unknown>;
  eliminarEquipo?(id: string): Promise<unknown>;
  actualizarEquipo?(id: string, payload: Record<string, unknown>): Promise<unknown>;
  agregarEquipo?(torneoId: string, payload: Record<string, unknown>): Promise<unknown>;
  partidos: { equipoLocalId?: unknown; equipoVisitaId?: unknown }[];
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
  };
}

const categoryName = (data: WizardData, id: string) => data.categorias.find(category => String(category.id) === id)?.nombre || "General";

/** Un equipo con id de texto ya existe en la base de datos; los nuevos llevan id numérico. */
export const isStoredTeam = (team: { id: string | number }): boolean => typeof team.id === "string";

/** Un equipo con partidos no se puede borrar: solo retirar. */
export function teamHasMatches(store: Pick<TorneosStorePort, "partidos">, team: { id: string | number }): boolean {
  return store.partidos.some(match => match.equipoLocalId === team.id || match.equipoVisitaId === team.id);
}

/** Crea el torneo, su sede, sus categorías y sus equipos. */
export async function createTournament(store: TorneosStorePort, { data, structures, teams }: SubmitInput): Promise<string> {
  const tournament = await store.crearTorneo(data);

  if (data.sedePrincipal) await store.agregarSede(tournament.id, { nombre: data.sedePrincipal });

  await store.agregarCategorias(
    tournament.id,
    data.categorias.map(category => ({ id: category.id, ...buildCategoryPayload(category, structures[String(category.id)], data.formato) })),
  );

  const flatTeams: Record<string, unknown>[] = [];
  for (const [catId, list] of Object.entries(teams)) {
    const grupo = categoryName(data, catId);
    list.forEach(team => flatTeams.push({ nombre: team.name, delegado: team.delegate, grupo, jugadores: [] }));
  }
  if (flatTeams.length > 0) await store.agregarMuchosEquipos(tournament.id, flatTeams);

  return tournament.id;
}

/** Sincroniza un torneo existente con lo que quedó en el asistente. */
export async function updateTournament(store: TorneosStorePort, initial: WizardInitialData & { id: string }, { data, structures, teams }: SubmitInput): Promise<void> {
  const tournamentId = initial.id;
  await store.actualizarTorneo(tournamentId, data);

  const storedCategories = initial.categorias || [];
  for (const stored of storedCategories) {
    if (!data.categorias.some(category => category.id === stored.id)) await store.eliminarCategoria?.(stored.id);
  }

  const newCategories: Record<string, unknown>[] = [];
  for (const category of data.categorias) {
    const payload = buildCategoryPayload(category, structures[String(category.id)], data.formato);
    if (storedCategories.some(stored => stored.id === category.id)) await store.actualizarCategoria?.(category.id, payload);
    else newCategories.push({ id: category.id, ...payload });
  }
  if (newCategories.length > 0 && store.agregarCategorias) await store.agregarCategorias(tournamentId, newCategories);

  const flatTeams = Object.values(teams).flat();
  for (const stored of initial.equipos || []) {
    if (!flatTeams.some(team => team.id === stored.id)) await store.eliminarEquipo?.(stored.id);
  }

  for (const [catId, list] of Object.entries(teams)) {
    const grupo = categoryName(data, catId);
    for (const team of list) {
      if (isStoredTeam(team)) {
        await store.actualizarEquipo?.(String(team.id), { nombre: team.name, delegado: team.delegate, grupo, estado: team.estado || "activo" });
      } else {
        await store.agregarEquipo?.(tournamentId, { nombre: team.name, delegado: team.delegate, grupo, jugadores: [], estado: "activo" });
      }
    }
  }
}
