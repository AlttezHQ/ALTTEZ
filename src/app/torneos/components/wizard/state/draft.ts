import type { WizardData, WizardDraft, WizardStepNumber } from "./types";
import { LAST_STEP } from "./steps";

/** Misma clave que usaban las versiones anteriores: los borradores existentes siguen siendo válidos. */
export const DRAFT_KEY = "crear_torneo_wizard";

/**
 * Versión del esquema del borrador.
 * 0: sin campo `version` (formato original, `{ step, data, structures, teams }`).
 * 1: el mismo contenido con `version: 1`. Los lectores antiguos ignoran el campo extra.
 * Al cambiar la forma de `data`, `structures` o `teams`, sube la versión y añade su migración en `MIGRATIONS`.
 */
export const DRAFT_VERSION = 1;

type RawDraft = Record<string, unknown>;

const MIGRATIONS: Record<number, (draft: RawDraft) => RawDraft> = {
  0: draft => ({ ...draft, version: 1 }),
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function clampStep(value: unknown): WizardStepNumber {
  const step = Number(value);
  if (!Number.isInteger(step) || step < 1) return 1;
  return Math.min(step, LAST_STEP) as WizardStepNumber;
}

/**
 * Lee un borrador guardado. Devuelve `null` si el texto no es JSON o no tiene forma de borrador,
 * y los campos que falten salen vacíos para que el resto del asistente aplique sus valores por defecto.
 */
export function parseDraft(raw: string | null): Partial<WizardDraft> | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;

  let draft: RawDraft = parsed;
  let version = typeof draft.version === "number" ? draft.version : 0;
  if (version > DRAFT_VERSION) return null;
  while (version < DRAFT_VERSION) {
    draft = MIGRATIONS[version](draft);
    version += 1;
  }

  const result: Partial<WizardDraft> = { step: clampStep(draft.step) };
  if (isRecord(draft.data)) result.data = draft.data as unknown as WizardData;
  if (isRecord(draft.structures)) result.structures = draft.structures as WizardDraft["structures"];
  if (isRecord(draft.teams)) result.teams = draft.teams as WizardDraft["teams"];
  return result;
}

export function serializeDraft(draft: WizardDraft): string {
  const { step, data, structures, teams } = draft;
  return JSON.stringify({ version: DRAFT_VERSION, step, data, structures, teams });
}

type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const loadDraft = (storage: DraftStorage): Partial<WizardDraft> | null => parseDraft(storage.getItem(DRAFT_KEY));
export const saveDraft = (storage: DraftStorage, draft: WizardDraft): void => storage.setItem(DRAFT_KEY, serializeDraft(draft));
export const clearDraft = (storage: DraftStorage): void => storage.removeItem(DRAFT_KEY);
