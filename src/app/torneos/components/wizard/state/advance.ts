import type { WizardAction } from "./reducer";
import { LAST_STEP, REQUIRED_STEP1 } from "./steps";
import type { Step1Errors, ToastSpec, WizardState, WizardStepNumber } from "./types";

export type AdvanceOutcome =
  /** No se avanza: el paso no está completo. */
  | { status: "blocked"; actions: WizardAction[]; toast?: ToastSpec }
  /** Se aplican las acciones y se pasa al paso siguiente. */
  | { status: "advance"; actions: WizardAction[]; toast?: ToastSpec }
  /** Era el último paso: hay que crear o guardar el torneo. */
  | { status: "submit"; actions: WizardAction[] };

const isFilled = (value: unknown) => Boolean(String(value ?? "").trim());

/**
 * Decide qué pasa al pulsar «Guardar y continuar» en el paso actual.
 * No toca el estado ni muestra avisos: devuelve las acciones y el aviso para que el llamador los aplique.
 */
export function evaluateAdvance(state: WizardState): AdvanceOutcome {
  const { step, data, structures, teams, catId } = state;
  const actions: WizardAction[] = [];
  let toast: ToastSpec | undefined;

  if (step === 1) {
    const errors: Step1Errors = {};
    REQUIRED_STEP1.forEach(field => { if (!isFilled(data[field])) errors[field] = true; });
    if (Object.keys(errors).length > 0) {
      return { status: "blocked", actions: [{ type: "setStep1Errors", errors }] };
    }
    actions.push({ type: "setStep1Errors", errors: {} });
    if (!catId && data.categorias.length > 0) actions.push({ type: "setActiveCategory", catId: data.categorias[0].id });
    if (data.categorias.length === 0) {
      return { status: "blocked", actions, toast: { message: "Agrega al menos una categoría para continuar.", type: "warning" } };
    }
  }

  if (step === 2) {
    const emptyCategories = data.categorias.filter(category => (teams[String(category.id)]?.length || 0) < 2);
    if (emptyCategories.length > 0) {
      return {
        status: "blocked",
        actions,
        toast: { message: "Hay categorías con menos de 2 equipos. Elimina las categorías vacías o agrega más equipos.", type: "warning" },
      };
    }
    actions.push({ type: "commitTeamCounts" });
  }

  if (step === 3) {
    const pending = data.categorias.filter(category => structures[String(category.id)]?.status !== "configured");
    if (pending.length > 0) {
      actions.push({ type: "configurePending", ids: pending.map(category => category.id) });
      toast = {
        message: `Mantuvimos «Grupos + fase final», la opción que veías, en: ${pending.map(category => category.nombre).join(", ")}. Puedes cambiarla desde el resumen.`,
        type: "info",
      };
    }
  }

  if (step < LAST_STEP) {
    actions.push({ type: "goToStep", step: (step + 1) as WizardStepNumber });
    return { status: "advance", actions, toast };
  }
  return { status: "submit", actions };
}

/** Solo se puede saltar hacia atrás: avanzar exige completar el paso con «Guardar y continuar». */
export const canJumpToStep = (current: number, target: number): boolean => target <= current;
