import type { WizardCategory } from "../../state/types";

export function toggleSelectedJornada(selected: number, jornada: number): number {
  return selected === jornada ? 0 : jornada;
}

export function changeCalendarStartDate(
  update: (key: "fechaInicio", value: string) => void,
  value: string,
): void {
  update("fechaInicio", value);
}

export function filterCalendarCategories(categories: readonly WizardCategory[], categoryId: string) {
  return categories
    .map((category, categoryIndex) => ({ category, categoryIndex }))
    .filter(({ category }) => categoryId === "all" || String(category.id) === categoryId);
}
