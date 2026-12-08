import { dateRangeError, matchDurationError, timeRangeError } from "../../../utils/scheduleValidation";
import type { WizardState } from "./types";

export type WizardStepId = "basics" | "teams" | "format" | "schedule" | "calendar" | "done";
export interface WizardStepIssue {
  field?: string;
  message?: string;
}
export interface WizardStepDefinition {
  id: WizardStepId;
  label: string;
  subtitle: string;
  validate: (state: WizardState) => WizardStepIssue[];
}

const requiredText = (field: "nombre" | "fechaInicio" | "fechaFin", value: string): WizardStepIssue[] =>
  value.trim() ? [] : [{ field, message: "Este campo es obligatorio." }];

const issue = (field: string, message: string | null): WizardStepIssue[] => message ? [{ field, message }] : [];

const validators: Record<WizardStepId, WizardStepDefinition["validate"]> = {
  basics: state => [
    ...requiredText("nombre", state.data.nombre),
    ...requiredText("fechaInicio", state.data.fechaInicio),
    ...requiredText("fechaFin", state.data.fechaFin),
    ...issue("fechaFin", dateRangeError(state.data.fechaInicio, state.data.fechaFin)),
  ],
  teams: state => [
    ...(state.data.categorias.length > 0 ? [] : [{ field: "categorias", message: "Agrega al menos una categoría." }]),
    ...state.data.categorias.flatMap(category =>
      (state.teams[String(category.id)]?.length ?? 0) >= 2
        ? []
        : [{ field: `teams.${category.id}`, message: `${category.nombre} necesita al menos 2 equipos.` }],
    ),
  ],
  format: () => [],
  schedule: ({ data }) => [
    ...(data.horarios.some(day => day.activo) ? [] : [{ field: "horarios", message: "Activa al menos un día de juego." }]),
    ...issue("duracionPartido", matchDurationError(data.duracionPartido)),
    ...data.horarios.filter(day => day.activo).flatMap(day => issue(`horarios.${day.dia}`, timeRangeError(day.inicio, day.fin))),
  ],
  calendar: () => [],
  done: () => [],
};

export const WIZARD_STEPS: readonly WizardStepDefinition[] = [
  { id: "basics", label: "Lo básico", subtitle: "Datos generales del torneo", validate: validators.basics },
  { id: "teams", label: "Equipos", subtitle: "Agrega las categorías y sus equipos", validate: validators.teams },
  { id: "format", label: "Formato", subtitle: "Elige cómo se jugará cada categoría", validate: validators.format },
  { id: "schedule", label: "Horarios", subtitle: "Define los días y horarios de juego", validate: validators.schedule },
  { id: "calendar", label: "Calendario", subtitle: "Revisa la planificación del torneo", validate: validators.calendar },
  { id: "done", label: "Listo", subtitle: "Tu torneo ya está creado", validate: validators.done },
];

const STEP_INDEX = new Map(WIZARD_STEPS.map((step, index) => [step.id, index]));
export const getStepIndex = (step: WizardStepId): number => STEP_INDEX.get(step) ?? 0;
export const getNextStep = (step: WizardStepId): WizardStepId | null => WIZARD_STEPS[getStepIndex(step) + 1]?.id ?? null;
export const getPreviousStep = (step: WizardStepId): WizardStepId | null => WIZARD_STEPS[getStepIndex(step) - 1]?.id ?? null;
export const canJumpToStep = (current: WizardStepId, target: WizardStepId): boolean =>
  getStepIndex(target) <= getStepIndex(current);
