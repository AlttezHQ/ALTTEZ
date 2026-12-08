import { estimateWizard, previewFixture } from "../../../utils/wizardEstimate";
import { parseDateOnly } from "../../../utils/dateOnly";
import type { PreviewMatch, WizardEstimate } from "../../../utils/wizardEstimate";
import { STEP_LABELS } from "./constants";
import { WIZARD_STEPS, getStepIndex } from "./steps";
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
export function suggestSeason(fechaInicio: string, fechaFin: string): string {
  if (!fechaInicio || !fechaFin) return "";
  const startYear = parseDateOnly(fechaInicio).getFullYear();
  const endYear = parseDateOnly(fechaFin).getFullYear();
  return startYear === endYear ? String(startYear) : `${startYear}-${endYear}`;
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

  const index = getStepIndex(step);
  score += Math.floor((index / (WIZARD_STEPS.length - 1)) * 35);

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
  const required = (["nombre", "fechaInicio", "fechaFin"] as const).map(field => data[field]);
  const items = step === "basics"
    ? [
        { label: "Información básica", complete: Boolean(data.nombre) },
        { label: "Fechas", complete: Boolean(data.fechaInicio && data.fechaFin) },
      ]
    : [{ label: STEP_LABELS[getStepIndex(step)], complete: step !== "done" }];
  return {
    totalLoaded: loadedTeamCount(teams),
    totalExpected: expectedTeamCount(data) || data.categorias.length * 2,
    requiredTotal: required.length,
    requiredCompleted: required.filter(value => String(value ?? "").trim()).length,
    items,
  };
}
