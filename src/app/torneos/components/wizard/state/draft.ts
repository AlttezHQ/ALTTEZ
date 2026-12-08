import type { WizardData, WizardDraft } from "./types";
import { WIZARD_STEPS } from "./steps";
import type { WizardStepId } from "./steps";

export const DRAFT_KEY = "crear_torneo_wizard";
export const DRAFT_VERSION = 2;

type RawDraft = Record<string, unknown>;
const LEGACY_STEPS: Record<number, WizardStepId> = {
  1: "basics",
  2: "teams",
  3: "format",
  4: "schedule",
  5: "format",
  6: "calendar",
  7: "calendar",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function migrateLegacyStep(value: unknown): WizardStepId {
  const numeric = Number(value);
  return Number.isInteger(numeric) ? LEGACY_STEPS[numeric] ?? "basics" : "basics";
}

const MIGRATIONS: Record<number, (draft: RawDraft) => RawDraft> = {
  0: draft => ({ ...draft, version: 1 }),
  1: draft => ({
    ...draft,
    version: 2,
    step: migrateLegacyStep(draft.step),
    seasonTouched: typeof draft.seasonTouched === "boolean"
      ? draft.seasonTouched
      : isRecord(draft.data) && Boolean(draft.data.temporada),
  }),
};

function parseStep(value: unknown): WizardStepId {
  return typeof value === "string" && WIZARD_STEPS.some(step => step.id === value)
    ? value as WizardStepId
    : "basics";
}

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
  if (version > DRAFT_VERSION || version < 0 || !Number.isInteger(version)) return null;
  while (version < DRAFT_VERSION) {
    draft = MIGRATIONS[version](draft);
    version += 1;
  }

  const result: Partial<WizardDraft> = {
    step: parseStep(draft.step),
    seasonTouched: typeof draft.seasonTouched === "boolean"
      ? draft.seasonTouched
      : isRecord(draft.data) && Boolean(draft.data.temporada),
  };
  if (isRecord(draft.data)) result.data = draft.data as unknown as WizardData;
  if (isRecord(draft.structures)) result.structures = draft.structures as WizardDraft["structures"];
  if (isRecord(draft.teams)) result.teams = draft.teams as WizardDraft["teams"];
  return result;
}

export function serializeDraft(draft: WizardDraft): string {
  const { step, data, structures, teams, seasonTouched } = draft;
  return JSON.stringify({ version: DRAFT_VERSION, step, data, structures, teams, seasonTouched });
}

type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type DraftScope = "create" | "edit";

export interface DraftStore {
  load(): Partial<WizardDraft> | null;
  save(draft: WizardDraft): void;
  clear(): void;
}

const NO_DRAFT: DraftStore = { load: () => null, save: () => undefined, clear: () => undefined };

/** The draft only belongs to tournament creation: an edit gets a store that never reads or writes it. */
export function createDraftStore(scope: DraftScope, getStorage: () => DraftStorage = () => window.localStorage): DraftStore {
  if (scope === "edit") return NO_DRAFT;
  return {
    load: () => parseDraft(getStorage().getItem(DRAFT_KEY)),
    save: draft => getStorage().setItem(DRAFT_KEY, serializeDraft(draft)),
    clear: () => getStorage().removeItem(DRAFT_KEY),
  };
}
