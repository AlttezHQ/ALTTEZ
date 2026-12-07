"use client";

import { ChevronRight, MoreHorizontal, Shield } from "lucide-react";
import { slotForMatch } from "../../../../utils/wizardEstimate";
import type { PreviewMatch, WizardEstimate } from "../../../../utils/wizardEstimate";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BG, BORDER, CARD, CU, HINT, MUTED, TEXT, slotDayLabel } from "../../parts/wizardStyle";
import type { WizardCategory, WizardTeam } from "../../state/types";

const PREVIEW_ROWS = 5;

function TeamCell({ name }: { name: string }) {
  return (
    <td style={{ padding: "12px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 20, height: 20, borderRadius: 4, background: BG, border: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Shield size={10} color={CU} /></div>
        <span style={{ fontWeight: 700, color: TEXT }}>{name}</span>
      </div>
    </td>
  );
}

const HEADERS: { label: string; center?: boolean }[] = [
  { label: "Fecha y hora" }, { label: "Cancha" }, { label: "Local" }, { label: "VS", center: true },
  { label: "Visitante" }, { label: "Árbitro" }, { label: "Estado" }, { label: "" },
];

interface CategoryMatchesPanelProps {
  category: WizardCategory;
  categoryIndex: number;
  jornada: number;
  jornadaMatches: number;
  estimate: WizardEstimate;
  round: PreviewMatch<WizardTeam>[];
  isCollapsed: boolean;
  onToggle: () => void;
}

export default function CategoryMatchesPanel({ category, categoryIndex, jornada, jornadaMatches, estimate, round, isCollapsed, onToggle }: CategoryMatchesPanelProps) {
  return (
    <div style={{ border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden", background: BG }}>
      <div
        onClick={onToggle}
        style={{ padding: "12px 16px", background: isCollapsed ? CARD : BG, borderBottom: isCollapsed ? "none" : `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: CU }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>{category.nombre}</span>
          <span style={{ fontSize: 11, color: HINT }}>({jornadaMatches} partidos)</span>
        </div>
        <ChevronRight size={16} color={HINT} style={{ transform: isCollapsed ? "rotate(0deg)" : "rotate(90deg)", transition: "transform 0.2s" }} />
      </div>

      {!isCollapsed && (
        <div style={{ background: BG, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ textAlign: "left", color: HINT, borderBottom: `1px solid ${BORDER}`, background: PALETTE.bgElevated }}>
                {HEADERS.map(({ label, center }) => (
                  <th key={label} style={{ padding: "10px 16px", fontWeight: 600, ...(center ? { textAlign: "center" } : null) }}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Math.min(jornadaMatches, PREVIEW_ROWS) }).map((_, mi) => {
                const slot = slotForMatch(estimate, jornada, categoryIndex, mi);
                const match = round[mi];

                return (
                  <tr key={mi} style={{ borderBottom: `1px solid ${BORDER}` }}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontWeight: 600, color: TEXT }}>{slot ? slotDayLabel(slot) : "—"}</div>
                      <div style={{ fontWeight: 700, color: TEXT }}>{slot?.inicio ?? "--:--"}</div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontWeight: 700, color: TEXT }}>{slot ? `C${slot.cancha}` : "—"}</div>
                      <div style={{ fontSize: 10, color: HINT }}>{slot ? `Cancha ${slot.cancha}` : "Sin cancha"}</div>
                    </td>
                    <TeamCell name={match?.home.name ?? "Por definir"} />
                    <td style={{ padding: "12px 16px", textAlign: "center", fontSize: 10, fontWeight: 900, color: PALETTE.amber }}>vs</td>
                    <TeamCell name={match?.away.name ?? "Por definir"} />
                    <td style={{ padding: "12px 16px", color: MUTED, fontWeight: 600 }}>—</td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: PALETTE.amber, background: PALETTE.amberDim, border: `1px solid ${PALETTE.amberBorder}`, padding: "4px 8px", borderRadius: 6, display: "inline-block" }}>Árbitro pendiente</div>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <button style={{ background: "none", border: "none", cursor: "pointer", color: HINT }}><MoreHorizontal size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {jornadaMatches > PREVIEW_ROWS && (
            <div style={{ padding: "12px", textAlign: "center", borderTop: `1px solid ${BORDER}` }}>
              <button style={{ background: "none", border: `1px solid ${BORDER}`, borderRadius: 8, padding: "8px 16px", fontSize: 12, fontWeight: 700, color: TEXT, cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={e => { e.currentTarget.style.background = BG; }} onMouseLeave={e => { e.currentTarget.style.background = "none"; }}>
                Ver todos los partidos de {category.nombre} ({jornadaMatches})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
