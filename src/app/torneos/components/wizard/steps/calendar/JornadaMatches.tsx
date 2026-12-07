"use client";

import { Calendar, Filter, List } from "lucide-react";
import { BG, BORDER, CU, HINT, MUTED, inputStyle, windowLabel } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";
import CategoryMatchesPanel from "./CategoryMatchesPanel";

/** Partidos de la jornada elegida, una sección plegable por categoría. */
export default function JornadaMatches({ jornada }: { jornada: number }) {
  const { state, dispatch, estimate, fixtures } = useWizard();
  const { data, collapsedCats } = state;

  return (
    <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Partidos de la Jornada {jornada}</h3>
          <span style={{ fontSize: 13, color: MUTED, fontWeight: 600 }}>
            {windowLabel(estimate.windows[jornada - 1])}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ display: "flex", background: BG, borderRadius: 8, padding: 4, border: `1px solid ${BORDER}` }}>
            <button style={{ background: BG, border: `1px solid ${BORDER}`, borderRadius: 6, width: 32, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: CU, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}><List size={14} /></button>
            <button style={{ background: "none", border: "none", width: 32, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: HINT }}><Calendar size={14} /></button>
          </div>
          <select style={{ ...inputStyle, height: 36, fontSize: 12, fontWeight: 600, paddingLeft: 12, paddingRight: 32, width: 160 }}>
            <option>Todas las categorías</option>
            {data.categorias.map(c => <option key={c.id}>{c.nombre}</option>)}
          </select>
          <button style={{ width: 36, height: 36, borderRadius: 8, background: BG, border: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: MUTED }}><Filter size={14} /></button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {data.categorias.map((cat, catIndex) => {
          const info = estimate.categories[catIndex];
          const jornadaMatches = info.matchesByRound[jornada - 1] ?? 0;
          if (jornadaMatches === 0) return null;

          const key = String(cat.id);
          const isCollapsed = collapsedCats[key] === undefined ? catIndex !== 0 : collapsedCats[key];

          return (
            <CategoryMatchesPanel
              key={cat.id}
              category={cat}
              categoryIndex={catIndex}
              jornada={jornada}
              jornadaMatches={jornadaMatches}
              estimate={estimate}
              round={fixtures[catIndex][jornada - 1] || []}
              isCollapsed={isCollapsed}
              onToggle={() => dispatch({ type: "updateCollapsed", updater: prev => ({ ...prev, [key]: !isCollapsed }) })}
            />
          );
        })}
      </div>
    </div>
  );
}
