import type {
  CategoryStructure,
  StructureMap,
  TeamMap,
  WizardCategory,
  WizardData,
  WizardDraft,
  WizardInitialData,
  WizardState,
} from "./types";
import { pickRules, sortCategories, teamCategoryResolver } from "./categories";
import { horariosFromConfig } from "./submit";
import { DEFAULT_SCHEDULING_CONFIG } from "../../../utils/scheduleWindows";

const DEFAULT_SCHEDULE = [
  { dia: "Lunes", activo: false, inicio: "08:00", fin: "18:00" },
  { dia: "Martes", activo: false, inicio: "08:00", fin: "18:00" },
  { dia: "Miércoles", activo: false, inicio: "08:00", fin: "18:00" },
  { dia: "Jueves", activo: false, inicio: "08:00", fin: "18:00" },
  { dia: "Viernes", activo: false, inicio: "08:00", fin: "18:00" },
  { dia: "Sábado", activo: true, inicio: "08:00", fin: "18:00" },
  { dia: "Domingo", activo: true, inicio: "08:00", fin: "18:00" },
];

const defaultSchedule = () => DEFAULT_SCHEDULE.map(day => ({ ...day }));

/** Un borrador o un torneo sin días definidos no deja activar ninguno: se parte de los valores por defecto. */
const withSchedule = (data: WizardData): WizardData =>
  Array.isArray(data.horarios) && data.horarios.length > 0 ? data : { ...data, horarios: defaultSchedule() };

/**
 * A config with `horariosPorDia` was written by the wizard and owns the schedule, duration and margin; creation leaves the tournament's separate fields empty.
 * Tournaments saved before keep their stored rows, duration and margin.
 * An existing tournament with neither was always scheduled with the engine defaults, so those are what the wizard shows and a plain save rewrites.
 */
function scheduleFromInitial(initial: WizardInitialData | null): Pick<WizardData, "horarios" | "duracionPartido" | "margenEntrePartidos"> {
  const saved = initial?.schedulingConfig;
  const hasRows = Boolean(initial?.horarios?.length);
  const config = Array.isArray(saved?.horariosPorDia) ? saved : initial?.id && !saved && !hasRows ? DEFAULT_SCHEDULING_CONFIG : null;
  const stored = hasRows ? initial!.horarios! : defaultSchedule();
  return {
    horarios: config ? horariosFromConfig(config, defaultSchedule()) : stored,
    duracionPartido: config?.duracionMin ?? (initial?.duracionPartido || 60),
    margenEntrePartidos: config?.margenMin ?? initial?.margenEntrePartidos ?? 10,
  };
}

/** Valores con los que arranca el asistente, con los datos iniciales encima cuando se edita un torneo. */
export function createInitialData(initial: WizardInitialData | null = null): WizardData {
  return {
    nombre: initial?.nombre || "",
    deporte: initial?.deporte || "Fútbol",
    temporada: initial?.temporada || "",
    fechaInicio: initial?.fechaInicio || "",
    fechaFin: initial?.fechaFin || "",
    organizador: initial?.organizador || "",
    sedePrincipal: initial?.sedePrincipal || "",
    descripcion: initial?.descripcion || "",
    formato: initial?.formato || "todos_contra_todos",
    categorias: initial?.categorias || (initial?.id ? [] : [{ id: "general", nombre: "General", teams: 0 }]),
    multiplesCategorias: true,
    autoBorrador: true,
    sedeUbicacion: initial?.sedeUbicacion || "",
    numCanchas: initial?.numCanchas || 1,
    arbitros: initial?.arbitros || [],
    ...scheduleFromInitial(initial),
  };
}

export function createInitialState(initial: WizardInitialData | null = null): WizardState {
  const data = createInitialData(initial);
  return {
    step: "basics",
    data,
    structures: {},
    teams: {},
    catId: "",
    collapsedCats: {},
    step1Errors: {},
    isLoaded: false,
    seasonTouched: Boolean(initial?.temporada),
    created: null,
  };
}

/** Todas las categorías salvo la primera quedan plegadas. */
export function collapseAllButFirst(categories: { id: string | number }[]): Record<string, boolean> {
  const collapsed: Record<string, boolean> = {};
  categories.forEach((category, index) => { collapsed[String(category.id)] = index !== 0; });
  return collapsed;
}

/** Estructuras y equipos de un torneo existente, en la forma que usa el asistente. */
export function mapInitialData(initial: WizardInitialData): { structures: StructureMap; teams: TeamMap } {
  const structures: StructureMap = {};
  const teams: TeamMap = {};
  const categories = initial.categorias || [];

  categories.forEach(c => {
    structures[String(c.id)] = {
      format: c.format || "todos_contra_todos",
      fases: c.fases || "ida",
      vueltas: c.vueltas || 1,
      grupos: c.grupos || 2,
      tpg: c.tpg || 4,
      cpg: c.cpg || 2,
      faseFinal: c.faseFinal || "final",
      desempate: c.desempate || "goal_diff",
      groupsCount: c.groupsCount || c.grupos || 2,
      groupLegs: c.groupLegs || c.fases || "ida",
      qualifyPerGroup: c.qualifyPerGroup || c.cpg || 2,
      playoffLegs: c.playoffLegs || "ida",
      finalLegs: c.finalLegs || "ida",
      ...pickRules(c),
    } as CategoryStructure;
  });

  const categoryOf = teamCategoryResolver(initial);
  (initial.equipos || []).forEach(e => {
    const catId = categoryOf(e) ?? String(categories[0]?.id || "general");
    (teams[catId] ??= []).push({
      id: e.id,
      name: e.nombre,
      delegate: e.delegado || "",
      logo: e.escudo || e.logo || null,
      color: e.color || null,
      players: e.jugadores?.length || 0,
      jugadores: e.jugadores || [],
      estado: e.estado || "activo",
    });
  });

  return { structures, teams };
}

const EDITABLE_FIELDS = [
  "nombre", "deporte", "temporada", "fechaInicio", "fechaFin", "organizador", "sedePrincipal", "descripcion",
  "formato", "categorias", "arbitros", "sedeUbicacion", "numCanchas",
] as const;

/**
 * Estado de un torneo que se está editando: los datos iniciales mandan sobre los valores por defecto.
 * La categoría activa es la primera en el orden recibido; después las categorías se ordenan.
 */
export function stateFromInitialData(initial: WizardInitialData, current: WizardState): WizardState {
  const { structures, teams } = mapInitialData(initial);
  const data: WizardData = { ...current.data };
  const target = data as unknown as Record<string, unknown>;
  EDITABLE_FIELDS.forEach(key => { if (initial[key]) target[key] = initial[key]; });
  Object.assign(data, scheduleFromInitial(initial));
  return stateWithoutDraft(
    { ...current, data: { ...data, categorias: sortCategories(data.categorias) }, structures, teams, seasonTouched: Boolean(initial.temporada) },
    data.categorias,
  );
}

/**
 * Aplica un borrador guardado sobre el estado actual (los campos del borrador pisan a los actuales).
 * La categoría activa es la primera del borrador tal como se guardó, antes de ordenar.
 */
export function stateFromDraft(draft: Partial<WizardDraft>, current: WizardState): WizardState {
  const merged = withSchedule({ ...current.data, ...(draft.data || {}) });
  const savedCategories = draft.data?.categorias ?? [];
  const firstCategory = savedCategories[0];
  return {
    ...current,
    step: draft.step || "basics",
    data: { ...merged, categorias: sortCategories(merged.categorias) },
    structures: { ...current.structures, ...(draft.structures || {}) },
    teams: { ...current.teams, ...(draft.teams || {}) },
    catId: firstCategory ? firstCategory.id : current.catId,
    collapsedCats: savedCategories.length > 0 ? collapseAllButFirst(savedCategories) : current.collapsedCats,
    seasonTouched: draft.seasonTouched ?? Boolean(draft.data?.temporada),
    isLoaded: true,
  };
}

/** Sin borrador guardado: se marca como cargado y, si hay categorías, la primera de `ordered` queda activa. */
export function stateWithoutDraft(current: WizardState, ordered: WizardCategory[] = current.data.categorias): WizardState {
  const firstCategory = ordered[0];
  if (!firstCategory) return { ...current, isLoaded: true };
  return {
    ...current,
    catId: firstCategory.id,
    collapsedCats: collapseAllButFirst(ordered),
    isLoaded: true,
  };
}
