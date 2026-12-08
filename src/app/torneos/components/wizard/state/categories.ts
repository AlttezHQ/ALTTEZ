import type { CategoryRules, WizardCategory, WizardInitialData } from "./types";

/** Las categorías se muestran siempre en orden natural por nombre ("Sub-9" antes de "Sub-11"). */
export function sortCategories(categories: WizardCategory[]): WizardCategory[] {
  if (categories.length < 2) return categories;
  const sorted = [...categories].sort((a, b) => a.nombre.localeCompare(b.nombre, undefined, { numeric: true }));
  return sorted.some((category, index) => category.id !== categories[index].id) ? sorted : categories;
}

/** Categorías nuevas creadas a mano en el asistente; el id es texto, como el de la columna donde se guarda. */
export function createCategories(names: string[]): WizardCategory[] {
  return names.map(nombre => ({ id: String(Date.now() + Math.random()), nombre, teams: 0 }));
}

export function categoryIdFromName(name: string, suffix: string): string {
  return `${name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${suffix}`;
}

const CATEGORY_RULE_KEYS = [
  "pointsConfig", "tiebreakers", "allowBestThirds", "bestThirdsCount", "assignmentMethod",
  "initialKnockoutRound", "crossingMethod", "knockoutTiebreakRule",
] as const satisfies readonly (keyof CategoryRules)[];

export function pickRules(source: CategoryRules): CategoryRules {
  const rules: Record<string, unknown> = {};
  for (const key of CATEGORY_RULE_KEYS) if (source[key] !== undefined) rules[key] = source[key];
  return rules as CategoryRules;
}

/**
 * Categoría de un equipo guardado, o null si no se puede determinar. El campo `grupo` guarda el nombre
 * de la categoría hasta que se generan los grupos y pasa a ser la letra del grupo; los partidos conservan
 * la categoría, así que sirven de respaldo cuando el equipo juega en una sola.
 */
export function teamCategoryResolver(initial: Pick<WizardInitialData, "categorias" | "partidos">) {
  const categories = initial.categorias ?? [];
  const idByName = new Map<string, string>();
  for (const category of categories) if (!idByName.has(category.nombre)) idByName.set(category.nombre, String(category.id));
  const knownIds = new Set(categories.map(category => String(category.id)));

  const matchCategoryByTeam = new Map<string, string | null>();
  for (const match of initial.partidos ?? []) {
    if (match.categoriaId == null || !knownIds.has(String(match.categoriaId))) continue;
    const categoryId = String(match.categoriaId);
    for (const teamId of [match.equipoLocalId, match.equipoVisitaId]) {
      if (teamId == null) continue;
      const seen = matchCategoryByTeam.get(String(teamId));
      matchCategoryByTeam.set(String(teamId), seen === undefined || seen === categoryId ? categoryId : null);
    }
  }

  return (team: { id: string | number; grupo?: string | null }): string | null =>
    idByName.get(team.grupo ?? "") ?? matchCategoryByTeam.get(String(team.id)) ?? null;
}
