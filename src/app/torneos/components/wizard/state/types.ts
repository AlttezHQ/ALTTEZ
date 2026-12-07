import type { WizardHorario, WizardStructure } from "../../../utils/wizardEstimate";

export type CategoryId = string | number;
export type WizardStepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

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

/** Estructura de competencia de una categoría más los campos extra que guardan los pasos 3 y 5. */
export type CategoryStructure = WizardStructure & {
  status?: string;
  fases?: number | string;
  grupos?: number;
  tpg?: number;
  cpg?: number;
  faseFinal?: string;
  desempate?: string;
  [key: string]: unknown;
};

export type RequiredField = "nombre" | "temporada" | "fechaInicio" | "fechaFin" | "organizador" | "sedePrincipal";
export type Step1Errors = Partial<Record<string, boolean>>;

export type StructureMap = Record<string, CategoryStructure>;
export type TeamMap = Record<string, WizardTeam[]>;

/** Lo único que se guarda en el navegador y se puede retomar. */
export interface WizardDraft {
  step: WizardStepNumber;
  data: WizardData;
  structures: StructureMap;
  teams: TeamMap;
}

export interface WizardState extends WizardDraft {
  catId: CategoryId | "";
  collapsedCats: Record<string, boolean>;
  step1Errors: Step1Errors;
  /** Verdadero cuando el borrador o los datos iniciales ya se aplicaron; no se guarda nada antes. */
  isLoaded: boolean;
}

export interface WizardInitialData extends Partial<WizardData> {
  id?: string;
  categorias?: (WizardCategory & { format?: string; fases?: number | string; vueltas?: number | string; grupos?: number; tpg?: number; cpg?: number; faseFinal?: string; desempate?: string; groupsCount?: number; groupLegs?: number | string; qualifyPerGroup?: number; playoffLegs?: number | string; finalLegs?: number | string })[];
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
}

export type ToastType = "info" | "success" | "warning" | "error";
export interface ToastSpec {
  message: string;
  type: ToastType;
}
