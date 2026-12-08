import { recommendStructure } from "../../../utils/tournamentAlgorithms";
import { WIZARD_STEPS, getNextStep } from "./steps";
import type { WizardAction } from "./reducer";
import type { ToastSpec, WizardState } from "./types";

export type AdvanceOutcome =
  | { status: "blocked"; actions: WizardAction[]; toast?: ToastSpec }
  | { status: "advance"; actions: WizardAction[]; toast?: ToastSpec }
  | { status: "submit"; actions: WizardAction[] }
  | { status: "complete"; actions: WizardAction[] };


export function evaluateAdvance(state: WizardState): AdvanceOutcome {
  const { step, data, structures, teams, catId } = state;
  const actions: WizardAction[] = [];

  if (step === "basics") {
    const errors: WizardState["step1Errors"] = {};
    for (const { field } of WIZARD_STEPS.find(definition => definition.id === "basics")!.validate(state)) {
      errors[field as keyof typeof errors] = true;
    }
    if (Object.keys(errors).length > 0) {
      return { status: "blocked", actions: [{ type: "setStep1Errors", errors }] };
    }
    actions.push({ type: "setStep1Errors", errors: {} });
    if (!catId && data.categorias.length > 0) actions.push({ type: "setActiveCategory", catId: data.categorias[0].id });
  }

  if (step === "teams") {
    const emptyCategories = data.categorias.filter(category => (teams[String(category.id)]?.length || 0) < 2);
    if (data.categorias.length === 0 || emptyCategories.length > 0) {
      return {
        status: "blocked",
        actions,
        toast: { message: data.categorias.length === 0
          ? "Agrega al menos una categoría para continuar."
          : "Hay categorías con menos de 2 equipos. Elimina las categorías vacías o agrega más equipos.",
        type: "warning" },
      };
    }
    actions.push({ type: "commitTeamCounts" });
  }

  let toast: ToastSpec | undefined;
  if (step === "format") {
    const pending = data.categorias.filter(category => structures[String(category.id)]?.status !== "configured");
    if (pending.length > 0) {
      actions.push({ type: "configurePending", ids: pending.map(category => category.id) });
      const recommendations = pending.filter(category => !structures[String(category.id)]?.format).map(category => {
        const count = teams[String(category.id)]?.length ?? 0;
        const format = recommendStructure(count).format;
        return `${category.nombre}: ${format === "todos_contra_todos" ? "Todos contra todos" : "Grupos + fase final"}`;
      });
      if (recommendations.length > 0) toast = { message: `Configuramos el formato recomendado: ${recommendations.join(", ")}.`, type: "info" };
    }
  }

  if (step === "schedule" && !data.horarios.some(day => day.activo)) {
    return { status: "blocked", actions, toast: { message: "Activa al menos un día de juego para continuar.", type: "warning" } };
  }

  if (step === "schedule") {
    const [firstIssue] = WIZARD_STEPS.find(definition => definition.id === "schedule")!.validate(state);
    if (firstIssue?.message) return { status: "blocked", actions, toast: { message: firstIssue.message, type: "warning" } };
  }

  if (step === "calendar") {
    for (const earlier of ["basics", "schedule"] as const) {
      const [firstIssue] = WIZARD_STEPS.find(definition => definition.id === earlier)!.validate(state);
      if (firstIssue) {
        const message = firstIssue.message ?? "Revisa los datos del torneo antes de crearlo.";
        return { status: "blocked", actions: [{ type: "goToStep", step: earlier }], toast: { message, type: "warning" } };
      }
    }
    return { status: "submit", actions };
  }

  if (step === "done") return { status: "complete", actions };

  const next = getNextStep(step);
  return next
    ? { status: "advance", actions: [...actions, { type: "goToStep", step: next }], toast }
    : { status: "complete", actions };
}
