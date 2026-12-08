import type { CategoryRules, WizardCategory } from "./types";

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
