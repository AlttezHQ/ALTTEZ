"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { TIEBREAKER_OPTIONS } from "../../../../utils/competitionEngine";
import { BORDER, CARD, CU, CU_DIM, HINT, MUTED, TEXT } from "../../parts/wizardStyle";

interface TiebreakerListProps {
  tiebreakers: string[];
  onChange: (next: string[]) => void;
}

export default function TiebreakerList({ tiebreakers, onChange }: TiebreakerListProps) {
  const moveUp   = (i: number) => { if (i === 0) return; const next = [...tiebreakers]; [next[i-1], next[i]] = [next[i], next[i-1]]; onChange(next); };
  const moveDown = (i: number) => { if (i === tiebreakers.length - 1) return; const next = [...tiebreakers]; [next[i], next[i+1]] = [next[i+1], next[i]]; onChange(next); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {tiebreakers.map((id, i) => {
        const opt = TIEBREAKER_OPTIONS.find(o => o.id === id);
        if (!opt) return null;
        return (
          <div key={id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: CARD, borderRadius: 9, border: `1px solid ${BORDER}` }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: CU, width: 18, textAlign: "center", background: CU_DIM, borderRadius: 5, padding: "2px 0" }}>{i + 1}</span>
            <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: TEXT }}>{opt.label}</span>
            <div style={{ display: "flex", gap: 4 }}>
              <button onClick={() => moveUp(i)}   disabled={i === 0}                        style={{ background: "none", border: `1px solid ${BORDER}`, borderRadius: 6, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: i === 0 ? "not-allowed" : "pointer", opacity: i === 0 ? 0.3 : 1 }}><ChevronLeft  size={12} color={MUTED} style={{ transform: "rotate(90deg)" }} /></button>
              <button onClick={() => moveDown(i)} disabled={i === tiebreakers.length - 1}  style={{ background: "none", border: `1px solid ${BORDER}`, borderRadius: 6, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: i === tiebreakers.length - 1 ? "not-allowed" : "pointer", opacity: i === tiebreakers.length - 1 ? 0.3 : 1 }}><ChevronRight size={12} color={MUTED} style={{ transform: "rotate(90deg)" }} /></button>
            </div>
          </div>
        );
      })}
      <p style={{ margin: "4px 0 0", fontSize: 10, color: HINT }}>Arrastra o usa las flechas para reordenar la prioridad de desempate.</p>
    </div>
  );
}
