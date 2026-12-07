"use client";

import { Info, Trophy } from "lucide-react";
import {
  CROSSING_METHOD_OPTIONS,
  INITIAL_ROUND_OPTIONS,
  KNOCKOUT_TIEBREAK_OPTIONS,
} from "../../../../utils/competitionEngine";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import ConfigSection from "./ConfigSection";
import RowInp from "./RowInp";
import type { GroupsConfig, GroupsPatch } from "./groupsConfig";

interface KnockoutSectionProps {
  cfg: GroupsConfig;
  totalQualified: number;
  onUpdate: GroupsPatch;
}

export default function KnockoutSection({ cfg, totalQualified, onUpdate }: KnockoutSectionProps) {
  const { initRound, crossMethod, playoffLegs, finalLegs, kTiebreak } = cfg;

  return (
    <ConfigSection number="C" title="Fase final / Eliminatoria" icon={Trophy} defaultOpen={false}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <RowInp label="Ronda inicial" type="select" value={initRound}
          onChange={v => onUpdate({ initialKnockoutRound: v })}
          options={INITIAL_ROUND_OPTIONS.map(o => ({ v: o.id, l: o.label }))} />
        <RowInp label="Tipo de cruce" type="select" value={crossMethod}
          onChange={v => onUpdate({ crossingMethod: v })}
          options={CROSSING_METHOD_OPTIONS.map(o => ({ v: o.id, l: o.label }))} />
        <RowInp label="Partidos por ronda" type="select" value={playoffLegs}
          onChange={v => onUpdate({ playoffLegs: parseInt(String(v)) || 1 })}
          options={[{ v: 1, l: "Partido único" }, { v: 2, l: "Ida y vuelta" }]} />
        <RowInp label="Gran final" type="select" value={finalLegs}
          onChange={v => onUpdate({ finalLegs: parseInt(String(v)) || 1 })}
          options={[{ v: 1, l: "Partido único" }, { v: 2, l: "Ida y vuelta" }]} />
      </div>

      <div style={{ gridColumn: "1 / -1" }}>
        <RowInp label="Regla de empate en eliminatoria" type="select" value={kTiebreak}
          onChange={v => onUpdate({ knockoutTiebreakRule: v })}
          options={KNOCKOUT_TIEBREAK_OPTIONS.map(o => ({ v: o.id, l: o.label }))} />
      </div>

      {/* Info chip: total de clasificados */}
      {totalQualified >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "rgba(59, 130, 246, 0.1)", border: `1px solid ${"rgba(59, 130, 246, 0.2)"}`, borderRadius: 10, marginTop: 4 }}>
          <Info size={14} color="#1A5FA8" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: "#3B82F6" }}>
            Con <strong>{totalQualified}</strong> clasificados, la fase final arranca en
            <strong> {totalQualified <= 2 ? "final" : totalQualified <= 4 ? "semifinal" : totalQualified <= 8 ? "cuartos de final" : "octavos de final"}</strong>.
            {totalQualified !== 2 && totalQualified !== 4 && totalQualified !== 8 && totalQualified !== 16 && (
              <span style={{ color: PALETTE.amber }}> Se generará una ronda preliminar para los equipos sin bye.</span>
            )}
          </span>
        </div>
      )}
    </ConfigSection>
  );
}
