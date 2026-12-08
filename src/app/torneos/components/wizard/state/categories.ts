import type { WizardCategory } from "./types";

/** Las categorías se muestran siempre en orden natural por nombre ("Sub-9" antes de "Sub-11"). */
export function sortCategories(categories: WizardCategory[]): WizardCategory[] {
  if (categories.length < 2) return categories;
  const sorted = [...categories].sort((a, b) => a.nombre.localeCompare(b.nombre, undefined, { numeric: true }));
  return sorted.some((category, index) => category.id !== categories[index].id) ? sorted : categories;
}

export function categoryIdFromName(name: string, suffix: string): string {
  return `${name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${suffix}`;
}
