import { DEFAULT_GROUPS_PLUS_KNOCKOUT_CONFIG } from "../../../../utils/competitionEngine";
import type { CategoryStructure } from "../../state/types";

/** Campos de "Grupos + fase final" con sus valores por defecto ya aplicados. */
export function resolveGroupsConfig(s: CategoryStructure) {
  // Merge con defaults para garantizar que todos los campos existen
  const cfg = { ...DEFAULT_GROUPS_PLUS_KNOCKOUT_CONFIG, ...s };

  return {
    groupsCount:     cfg.groupsCount     ?? 2,
    groupLegs:       cfg.groupLegs       ?? 1,
    qualifyPerGroup: cfg.qualifyPerGroup ?? 2,
    assignMethod:    cfg.assignmentMethod ?? "auto_serpentina",
    allowBestThirds: cfg.allowBestThirds ?? false,
    bestThirdsCount: cfg.bestThirdsCount ?? 0,
    pointsWin:       cfg.pointsConfig?.win  ?? 3,
    pointsDraw:      cfg.pointsConfig?.draw ?? 1,
    pointsLoss:      cfg.pointsConfig?.loss ?? 0,
    tiebreakers:     cfg.tiebreakers     ?? [...DEFAULT_GROUPS_PLUS_KNOCKOUT_CONFIG.tiebreakers],
    initRound:       cfg.initialKnockoutRound ?? "auto",
    crossMethod:     cfg.crossingMethod   ?? "auto_position",
    kTiebreak:       cfg.knockoutTiebreakRule ?? "penalties",
    playoffLegs:     cfg.playoffLegs      ?? 1,
    finalLegs:       cfg.finalLegs        ?? 1,
  };
}

export type GroupsConfig = ReturnType<typeof resolveGroupsConfig>;
export type GroupsPatch = (patch: Partial<CategoryStructure> & Record<string, unknown>) => void;
