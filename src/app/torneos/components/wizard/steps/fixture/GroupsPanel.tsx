"use client";

import { motion } from "framer-motion";
import { ChevronRight, Shield, Users, Zap } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { previewGroups } from "../../../../utils/wizardEstimate";
import { BG, BORDER, CARD, CU, CU_DIM, HINT, MUTED, TEXT } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";

/** Equipos por grupo de cada categoría con fase de grupos, con botón para re-sortear. */
export default function GroupsPanel() {
  const { state, dispatch, estimate } = useWizard();
  const { data, structures, teams, collapsedCats } = state;

  return (
    <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 32, marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 700 }}>Distribución de Grupos</h2>
          <p style={{ margin: 0, fontSize: 14, color: MUTED }}>Visualiza cómo quedarán asignados los equipos en cada categoría.</p>
        </div>
        <button
          onClick={() => dispatch({ type: "reshuffleTeams", random: Math.random })}
          style={{ background: PALETTE.amberDim, border: `1px solid ${PALETTE.amberBorder}`, color: PALETTE.amber, padding: "10px 20px", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background = PALETTE.amberDim; e.currentTarget.style.transform = "rotate(-2deg) scale(1.05)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = PALETTE.amberDim; e.currentTarget.style.transform = "rotate(0deg) scale(1)"; }}
        >
          <Zap size={16} /> Re-sortear equipos
        </button>
      </div>

      {data.categorias.map((cat, catIndex) => {
        const key = String(cat.id);
        const s = estimate.categories[catIndex].structure;
        const tList = teams[key] || [];
        if (s.format !== "grupos_playoffs") return null;

        const gCount = s.groupsCount;
        const groups = previewGroups(structures[key], tList);
        const isCollapsed = collapsedCats[key];

        return (
          <div key={cat.id} style={{ marginBottom: 20 }}>
            {/* Category Header (Accordion) */}
            <div
              onClick={() => dispatch({ type: "updateCollapsed", updater: prev => ({ ...prev, [key]: !prev[key] }) })}
              style={{
                padding: "16px 24px",
                background: isCollapsed ? CARD : BG,
                borderRadius: 16,
                border: `1.5px solid ${isCollapsed ? BORDER : CU_DIM}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: isCollapsed ? "none" : "0 4px 12px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: isCollapsed ? BG : CU_DIM, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                  <Users size={20} color={isCollapsed ? HINT : CU} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: TEXT }}>{cat.nombre}</div>
                  <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>
                    {gCount} grupos · {tList.length} equipos · {Math.ceil(tList.length / gCount)} promedio por grupo
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {!isCollapsed && <span style={{ fontSize: 11, fontWeight: 700, color: CU, background: CU_DIM, padding: "4px 8px", borderRadius: 6 }}>EDITABLE</span>}
                <div style={{ transform: isCollapsed ? "rotate(0deg)" : "rotate(90deg)", transition: "transform 0.3s", display: "flex", alignItems: "center" }}>
                  <ChevronRight size={20} color={HINT} />
                </div>
              </div>
            </div>

            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ paddingTop: 24, paddingLeft: 8, paddingRight: 8 }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
                  {groups.map((g, gi) => (
                    <div key={gi} style={{ background: BG, borderRadius: 20, border: `1px solid ${BORDER}`, boxShadow: "0 2px 8px rgba(0,0,0,0.02)", overflow: "hidden", transition: "transform 0.2s" }}>
                      <div style={{ padding: "14px 20px", background: CARD, borderBottom: `1px solid ${BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: 700, fontSize: 14, color: TEXT }}>Grupo {g.label}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: HINT }}>{g.teams.length} equipos</span>
                      </div>
                      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                        {g.teams.map((t, ti) => (
                          <div key={ti} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 12, background: "#F8F9FA", border: "1px solid #F1F3F5", transition: "all 0.2s" }}>
                            <span style={{ color: HINT, fontWeight: 700, fontSize: 11, width: 16 }}>{ti + 1}</span>
                            <div style={{ width: 28, height: 28, borderRadius: 8, background: BG, border: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <Shield size={14} color={CU} />
                            </div>
                            <span style={{ fontWeight: 700, fontSize: 13, color: TEXT }}>{t.name}</span>
                          </div>
                        ))}
                        {g.teams.length === 0 && <div style={{ padding: 20, textAlign: "center", color: HINT, fontSize: 12, fontStyle: "italic" }}>Sin equipos asignados</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
}
