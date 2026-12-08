import type { ScheduleWindows } from "../../../utils/scheduleWindows";
import type { WizardHorario, WizardStructure } from "../../../utils/wizardEstimate";
import type { WizardStepId } from "./steps";

export type CategoryId = string | number;

export interface WizardCategory {
  id: CategoryId;
  nombre: string;
  teams?: number;
}

export interface WizardTeam {
  id: string | number;
  name: string;
  delegate?: string;
  players?: number;
  jugadores?: unknown[];
  logo?: string | null;
  color?: string | null;
  /** "activo" | "retirado". Los equipos importados no lo traen. */
  estado?: string;
  status?: string;
  category?: string;
  reason?: string;
}

export interface WizardReferee {
  id: string | number;
  name: string;
  matches?: number;
  photo?: string | null;
  disponibilidad?: string;
  [key: string]: unknown;
}

export interface WizardData {
  nombre: string;
  deporte: string;
  temporada: string;
  fechaInicio: string;
  fechaFin: string;
  organizador: string;
  sedePrincipal: string;
  descripcion: string;
  formato: string;
  categorias: WizardCategory[];
  multiplesCategorias: boolean;
  autoBorrador: boolean;
  sedeUbicacion: string;
  numCanchas: number;
  duracionPartido: number;
  margenEntrePartidos: number;
  arbitros: WizardReferee[];
  horarios: WizardHorario[];
}

export interface CategoryRules {
  pointsConfig?: { win: number; draw: number; loss: number };
  tiebreakers?: string[];
  allowBestThirds?: boolean;
  bestThirdsCount?: number;
  assignmentMethod?: string;
  initialKnockoutRound?: string;
  crossingMethod?: string;
  knockoutTiebreakRule?: string;
}

/** Estructura de competencia de una categoría más los campos extra que guardan los pasos 3 y 5. */
export type CategoryStructure = WizardStructure & CategoryRules & {
  status?: string;
  fases?: number | string;
  grupos?: number;
  tpg?: number;
  cpg?: number;
  faseFinal?: string;
  desempate?: string;
  [key: string]: unknown;
};

export type RequiredField = "nombre" | "fechaInicio" | "fechaFin";
export type Step1Errors = Partial<Record<RequiredField, boolean>>;

export type StructureMap = Record<string, CategoryStructure>;
export type TeamMap = Record<string, WizardTeam[]>;

/** Lo único que se guarda en el navegador y se puede retomar. */
export interface WizardDraft {
  step: WizardStepId;
  data: WizardData;
  structures: StructureMap;
  teams: TeamMap;
  seasonTouched: boolean;
}

export interface WizardCreated {
  id: string;
  slug: string;
  nombre: string;
}

export interface WizardProfileDefaults {
  organizador?: string;
  sedePrincipal?: string;
}

export interface WizardState extends WizardDraft {
  catId: CategoryId | "";
  collapsedCats: Record<string, boolean>;
  step1Errors: Step1Errors;
  created: WizardCreated | null;
  isLoaded: boolean;
}

export interface WizardInitialData extends Partial<WizardData> {
  id?: string;
  schedulingConfig?: (ScheduleWindows & { duracionMin?: number; margenMin?: number }) | null;
  categorias?: (WizardCategory & { format?: string; fases?: number | string; vueltas?: number | string; grupos?: number; tpg?: number; cpg?: number; faseFinal?: string; desempate?: string; groupsCount?: number; groupLegs?: number | string; qualifyPerGroup?: number; playoffLegs?: number | string; finalLegs?: number | string } & CategoryRules)[];
  equipos?: {
    id: string;
    nombre: string;
    grupo?: string;
    delegado?: string;
    escudo?: string | null;
    logo?: string | null;
    color?: string | null;
    jugadores?: unknown[];
    estado?: string;
  }[];
  partidos?: {
    categoriaId?: string | number | null;
    equipoLocalId?: string | number | null;
    equipoVisitaId?: string | number | null;
  }[];
}

export type ToastType = "info" | "success" | "warning" | "error";
export interface ToastSpec {
  message: string;
  type: ToastType;
}
