"use client";

import { AlertCircle } from "lucide-react";
import { canGenerateFixture } from "../../../../utils/competitionEngine";
import type { TournamentMath } from "../../../../utils/wizardEstimate";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import type { CategoryStructure } from "../../state/types";
import GroupStageSection from "./GroupStageSection";
import KnockoutSection from "./KnockoutSection";
import PointsSection from "./PointsSection";
import { resolveGroupsConfig } from "./groupsConfig";
import type { GroupsPatch } from "./groupsConfig";

// Panel expandido de configuración para el formato "Grupos + Fase Final".
// Es un componente puro: recibe `s` (structure de la categoría activa) y llama `onUpdate(patch)`.

interface GroupsPlusFinalConfigProps {
  s: CategoryStructure;
  tCount: number;
  math: TournamentMath | null | undefined;
  onUpdate: GroupsPatch;
}

export default function GroupsPlusFinalConfig({ s, tCount, math, onUpdate }: GroupsPlusFinalConfigProps) {
  const cfg = resolveGroupsConfig(s);
  const { groupsCount } = cfg;

  // Cálculos en tiempo real
  const teamsPerGroup  = groupsCount > 0 ? Math.ceil(tCount / groupsCount) : 0;
  const totalQualified = math?.totalQualified ?? 0;
  const groupMatches   = math?.groupStageMatches ?? 0;

  const validationResult = canGenerateFixture(
    Array.from({ length: tCount }, (_, i) => ({ id: i })),
    { groupsCount }
  );

  return (
    <div style={{ marginBottom: 8 }}>
      {/* Validation banner */}
      {!validationResult.ok && (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 16px", background: PALETTE.dangerDim, border: `1px solid ${PALETTE.dangerBorder}`, borderRadius: 12, marginBottom: 16 }}>
          <AlertCircle size={16} color={PALETTE.danger} style={{ flexShrink: 0, marginTop: 1 }} />
          <span style={{ fontSize: 12, color: PALETTE.danger, fontWeight: 600 }}>{validationResult.reason}</span>
        </div>
      )}

      <GroupStageSection cfg={cfg} teamsPerGroup={teamsPerGroup} groupMatches={groupMatches} totalQualified={totalQualified} onUpdate={onUpdate} />
      <PointsSection cfg={cfg} onUpdate={onUpdate} />
      <KnockoutSection cfg={cfg} totalQualified={totalQualified} onUpdate={onUpdate} />
    </div>
  );
}
