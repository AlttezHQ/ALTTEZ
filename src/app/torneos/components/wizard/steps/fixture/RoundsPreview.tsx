"use client";

import { BG, BORDER, CARD, CU, HINT, MUTED, TEXT } from "../../parts/wizardStyle";
import type { PreviewMatch } from "../../../../utils/wizardEstimate";
import type { WizardTeam } from "../../state/types";

interface RoundsPreviewProps {
  format: string;
  rounds: PreviewMatch<WizardTeam>[][];
  remainingRounds: number;
}

const formatLabel = (format: string) =>
  format === "eliminacion" ? "Primera ronda" : format === "todos_contra_todos" ? "Liga" : "Fase de Grupos";

/** Primeras jornadas de enfrentamientos de una categoría y cuántas quedan sin mostrar. */
export default function RoundsPreview({ format, rounds, remainingRounds }: RoundsPreviewProps) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 16 }}>Enfrentamientos previstos ({formatLabel(format)})</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {rounds.length > 0 ? (
          rounds.map((round, ri) => (
            <div key={ri} style={{ background: CARD, borderRadius: 16, padding: "16px 24px", border: `1px solid ${BORDER}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 12, letterSpacing: "0.05em" }}>JORNADA {ri + 1}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                {round.map((m, mi) => (
                  <div key={mi} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: BG, padding: "12px 16px", borderRadius: 12, border: `1px solid ${BORDER}`, boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                    <div style={{ flex: 1, textAlign: "right", fontWeight: 700, fontSize: 13 }}>{m.home.name}</div>
                    <div style={{ padding: "0 16px", fontWeight: 900, color: CU, fontSize: 12 }}>VS</div>
                    <div style={{ flex: 1, fontWeight: 700, fontSize: 13 }}>{m.away.name}</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div style={{ padding: 40, textAlign: "center", color: HINT }}>Agrega equipos para ver el fixture tentativo</div>
        )}
        {remainingRounds > 0 && (
          <div style={{ textAlign: "center", padding: 12, color: HINT, fontSize: 12, fontStyle: "italic" }}>... y {remainingRounds} jornada(s) más según la estructura elegida</div>
        )}
      </div>
    </div>
  );
}
