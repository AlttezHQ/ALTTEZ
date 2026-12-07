"use client";

import { BarChart2 } from "lucide-react";
import { BG, BORDER, CU, MUTED, TEXT } from "../../parts/wizardStyle";
import ConfigSection from "./ConfigSection";
import TiebreakerList from "./TiebreakerList";
import type { GroupsConfig, GroupsPatch } from "./groupsConfig";

type PointsField = "win" | "draw" | "loss";

interface PointsSectionProps {
  cfg: GroupsConfig;
  onUpdate: GroupsPatch;
}

export default function PointsSection({ cfg, onUpdate }: PointsSectionProps) {
  const { pointsWin, pointsDraw, pointsLoss, tiebreakers } = cfg;

  const patchPoints = (field: PointsField, val: number) =>
    onUpdate({ pointsConfig: { win: pointsWin, draw: pointsDraw, loss: pointsLoss, [field]: parseInt(String(val)) || 0 } });

  const fields: { label: string; field: PointsField; value: number }[] = [
    { label: "Puntos por victoria", field: "win",  value: pointsWin  },
    { label: "Puntos por empate",   field: "draw", value: pointsDraw },
    { label: "Puntos por derrota",  field: "loss", value: pointsLoss },
  ];

  return (
    <ConfigSection number="B" title="Puntos y criterios de desempate" icon={BarChart2} defaultOpen={false}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 20 }}>
        {fields.map(({ label, field, value }) => (
          <div key={field} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: MUTED, marginBottom: 8, letterSpacing: "0.03em" }}>{label.toUpperCase()}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <button onClick={() => patchPoints(field, value - 1)} disabled={value <= 0} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${BORDER}`, background: BG, cursor: value <= 0 ? "not-allowed" : "pointer", fontSize: 16, fontWeight: 700, color: TEXT, opacity: value <= 0 ? 0.3 : 1 }}>−</button>
              <span style={{ fontSize: 22, fontWeight: 800, color: CU, minWidth: 32, textAlign: "center" }}>{value}</span>
              <button onClick={() => patchPoints(field, value + 1)} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${BORDER}`, background: BG, cursor: "pointer", fontSize: 16, fontWeight: 700, color: TEXT }}>+</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 12, letterSpacing: "0.04em" }}>CRITERIOS DE DESEMPATE (en orden de prioridad)</div>
        <TiebreakerList
          tiebreakers={tiebreakers}
          onChange={next => onUpdate({ tiebreakers: next })}
        />
      </div>
    </ConfigSection>
  );
}
