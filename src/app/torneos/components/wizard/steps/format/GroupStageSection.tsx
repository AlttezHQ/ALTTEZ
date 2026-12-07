"use client";

import { LayoutGrid } from "lucide-react";
import { ASSIGNMENT_METHOD_OPTIONS } from "../../../../utils/competitionEngine";
import { BG, BORDER, CU, CU_BOR, CU_DIM, MUTED } from "../../parts/wizardStyle";
import Switch from "../../parts/Switch";
import ConfigSection from "./ConfigSection";
import RowInp from "./RowInp";
import type { GroupsConfig, GroupsPatch } from "./groupsConfig";

interface GroupStageSectionProps {
  cfg: GroupsConfig;
  teamsPerGroup: number;
  groupMatches: number;
  totalQualified: number;
  onUpdate: GroupsPatch;
}

export default function GroupStageSection({ cfg, teamsPerGroup, groupMatches, totalQualified, onUpdate }: GroupStageSectionProps) {
  const { groupsCount, groupLegs, qualifyPerGroup, assignMethod, allowBestThirds, bestThirdsCount } = cfg;

  return (
    <ConfigSection number="A" title="Fase de grupos" icon={LayoutGrid} defaultOpen={true}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 14 }}>
        <RowInp label="Número de grupos" type="number" value={groupsCount}
          onChange={v => onUpdate({ groupsCount: Math.max(1, parseInt(String(v)) || 1) })} />
        <RowInp label="Vueltas por grupo" type="select" value={groupLegs}
          onChange={v => onUpdate({ groupLegs: parseInt(String(v)) || 1 })}
          options={[{ v: 1, l: "Una vuelta" }, { v: 2, l: "Ida y vuelta" }]} />
        <RowInp label="Clasifican por grupo" type="number" value={qualifyPerGroup}
          onChange={v => onUpdate({ qualifyPerGroup: Math.max(1, parseInt(String(v)) || 1) })} />
      </div>

      <RowInp label="Método de asignación" type="select" value={assignMethod}
        onChange={v => onUpdate({ assignmentMethod: v })}
        options={ASSIGNMENT_METHOD_OPTIONS.map(o => ({ v: o.id, l: o.label }))} />

      {/* Mejores terceros */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: BG, borderRadius: 10, marginTop: 14 }}>
        <Switch
          active={allowBestThirds}
          onChange={v => onUpdate({ allowBestThirds: v, bestThirdsCount: v ? 1 : 0 })}
          label="Incluir mejores terceros"
          desc="Permite clasificar los mejores equipos de tercer lugar entre todos los grupos."
        />
        {allowBestThirds && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
            <span style={{ fontSize: 11, color: MUTED, fontWeight: 600 }}>Cantidad:</span>
            <input
              type="number" min="1" max={groupsCount} value={bestThirdsCount}
              onChange={e => onUpdate({ bestThirdsCount: Math.min(groupsCount, Math.max(1, parseInt(e.target.value) || 1)) })}
              style={{ width: 52, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "4px 8px", fontSize: 13, fontWeight: 700, textAlign: "center", background: BG }}
            />
          </div>
        )}
      </div>

      {/* Stat chips */}
      <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
        {[
          { label: "Equipos/grupo", value: teamsPerGroup },
          { label: "Partidos grupos", value: groupMatches },
          { label: "Total clasificados", value: totalQualified },
        ].map(({ label, value }) => (
          <div key={label} style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "10px 8px", background: CU_DIM, border: `1px solid ${CU_BOR}`, borderRadius: 10 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: CU }}>{value}</div>
            <div style={{ fontSize: 9, fontWeight: 700, color: MUTED, marginTop: 2, letterSpacing: "0.04em" }}>{label.toUpperCase()}</div>
          </div>
        ))}
      </div>
    </ConfigSection>
  );
}
