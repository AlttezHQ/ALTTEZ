import type { WizardReferee } from "../../state/types";
import type { WizardHorario } from "../../../../utils/wizardEstimate";
import type { Suggestion } from "./suggestion";

export function toggleScheduleDay(days: WizardHorario[], day: string): WizardHorario[] {
  return days.map(item => item.dia === day ? { ...item, activo: !item.activo } : item);
}

export function applyFirstScheduleToAll(days: WizardHorario[]): WizardHorario[] {
  const firstActive = days.find(day => day.activo);
  return firstActive ? days.map(day => ({ ...day, inicio: firstActive.inicio, fin: firstActive.fin })) : days;
}

export function addReferee(referees: WizardReferee[], name: string): WizardReferee[] {
  const normalized = name.trim();
  return normalized ? [...referees, { id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${referees.length}`, name: normalized, matches: 0, disponibilidad: "completa" }] : referees;
}

export function removeReferee(referees: WizardReferee[], id: WizardReferee["id"]): WizardReferee[] {
  return referees.filter(referee => referee.id !== id);
}

export function applyFeasibilitySuggestions<T extends { fechaFin: string; numCanchas: number; horarios: WizardHorario[] }>(
  data: T,
  suggestions: Suggestion[],
  estimateEndDate: (data: T) => string | null,
): T {
  const next = { ...data, horarios: [...data.horarios] };
  for (const suggestion of suggestions) {
    if (suggestion.action === "agregar_canchas" && suggestion.value !== undefined) next.numCanchas = suggestion.value;
    if (suggestion.action === "activar_dias") {
      const index = next.horarios.findIndex(day => !day.activo);
      if (index !== -1) next.horarios[index] = { ...next.horarios[index], activo: true };
    }
  }
  if (suggestions.some(suggestion => suggestion.action === "ajustar_fecha")) next.fechaFin = estimateEndDate(next) ?? next.fechaFin;
  return next;
}
