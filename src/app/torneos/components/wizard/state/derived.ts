import { estimateWizard, previewFixture } from "../../../utils/wizardEstimate";
import type { PreviewMatch, WizardEstimate } from "../../../utils/wizardEstimate";
import { STEP_LABELS } from "./constants";
import { REQUIRED_STEP1 } from "./steps";
import type { StructureMap, TeamMap, WizardData, WizardState, WizardTeam } from "./types";

/** Calendario y números del torneo a partir de lo cargado hasta ahora. */
export function estimateFor(data: WizardData, teams: TeamMap, structures: StructureMap): WizardEstimate {
  return estimateWizard({
    categorias: data.categorias,
    teams,
    structures,
    horarios: data.horarios,
    numCanchas: data.numCanchas,
    duracionPartido: data.duracionPartido,
    margenEntrePartidos: data.margenEntrePartidos,
    fechaInicio: data.fechaInicio,
    fechaFin: data.fechaFin,
  });
}

/** Rondas de cada categoría, en el orden de `data.categorias`. */
export function fixturesFor(data: WizardData, teams: TeamMap, structures: StructureMap): PreviewMatch<WizardTeam>[][][] {
  return data.categorias.map(category => previewFixture(structures[String(category.id)], teams[String(category.id)] || []));
}

const loadedTeamCount = (teams: TeamMap) => Object.values(teams).flat().length;
const expectedTeamCount = (data: WizardData) => data.categorias.reduce((total, category) => total + (parseInt(String(category.teams)) || 0), 0);

/** Avance global (0 a 100) que muestra la barra superior. */
export function calculateProgress({ data, teams, structures, step }: Pick<WizardState, "data" | "teams" | "structures" | "step">): number {
  let score = 0;

  if (data.nombre && data.fechaInicio && data.fechaFin && data.sedePrincipal) score += 10;
  else if (data.nombre) score += 3;

  if (data.categorias.length > 0) score += 5;

  const expected = expectedTeamCount(data);
  const loaded = loadedTeamCount(teams);
  if (expected > 0) score += Math.min(20, Math.floor((loaded / expected) * 20));
  else if (loaded > 0) score += 10;

  if (data.arbitros.length > 0) score += 10;

  const configured = data.categorias.filter(category => structures[String(category.id)]?.status === "configured").length;
  if (data.categorias.length > 0) score += Math.floor((configured / data.categorias.length) * 20);

  if (step >= 5) score += 10;
  if (step >= 6) score += 15;
  if (step >= 7) score += 10;

  return Math.min(100, score);
}

export interface WizardSummary {
  totalLoaded: number;
  totalExpected: number;
  requiredTotal: number;
  requiredCompleted: number;
  items: { label: string; complete: boolean }[];
}

/** Datos del panel lateral de resumen. */
export function summarize({ data, teams, step }: Pick<WizardState, "data" | "teams" | "step">): WizardSummary {
  const required = REQUIRED_STEP1.map(field => data[field]);
  const items = step === 1
    ? [
        { label: "Información básica", complete: Boolean(data.nombre && data.deporte && data.temporada) },
        { label: "Fechas", complete: Boolean(data.fechaInicio && data.fechaFin) },
        { label: "Organizador", complete: Boolean(data.organizador) },
        { label: "Sede", complete: Boolean(data.sedePrincipal) },
      ]
    : [{ label: STEP_LABELS[step - 1], complete: step < 7 }];
  return {
    totalLoaded: loadedTeamCount(teams),
    totalExpected: expectedTeamCount(data) || data.categorias.length * 2,
    requiredTotal: required.length,
    requiredCompleted: required.filter(value => String(value ?? "").trim()).length,
    items,
  };
}
