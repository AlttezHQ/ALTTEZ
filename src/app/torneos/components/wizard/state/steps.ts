import type { RequiredField, WizardStepNumber } from "./types";

export const LAST_STEP: WizardStepNumber = 7;

/** Campos que el paso 1 exige antes de avanzar. */
export const REQUIRED_STEP1: readonly RequiredField[] = ["nombre", "temporada", "fechaInicio", "fechaFin", "organizador", "sedePrincipal"];
