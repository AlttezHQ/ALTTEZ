"use client";

import React from "react";
import { Trophy } from "lucide-react";
import { BG, BORDER, CU, CU_DIM, MUTED, TEXT } from "../../parts/wizardStyle";

interface PlayoffSchemeProps {
  groupsCount: number;
  initialRound?: string;
}

/** Esquema de fase final de una categoría con grupos + playoffs. */
export default function PlayoffScheme({ groupsCount, initialRound }: PlayoffSchemeProps) {
  const phases = [
    { label: "Clasificación", desc: `${groupsCount} grupos` },
    { label: initialRound ?? "Final", desc: "Eliminación directa" },
    { label: "Gran Final", desc: "Campeón" },
  ];

  return (
    <div style={{ background: BG, borderRadius: 20, padding: 24, border: `1px solid ${BORDER}` }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: TEXT, marginBottom: 20 }}>Esquema de Fase Final (Playoffs)</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
        {phases.map((phase, si, arr) => (
          <React.Fragment key={si}>
            <div style={{ textAlign: "center", zIndex: 1 }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: si === arr.length - 1 ? CU : BG, border: `2px solid ${CU}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", color: si === arr.length - 1 ? "#FFF" : CU }}>
                {si === arr.length - 1 ? <Trophy size={20} /> : <div style={{ fontWeight: 700 }}>{si + 1}</div>}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{phase.label}</div>
              <div style={{ fontSize: 11, color: MUTED }}>{phase.desc}</div>
            </div>
            {si < arr.length - 1 && (
              <div style={{ flex: 1, height: 2, background: CU_DIM, margin: "0 10px", marginTop: -25 }} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
