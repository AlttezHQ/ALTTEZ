"use client";

import { motion } from "framer-motion";
import { BarChart2, CheckCircle, Edit3 } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { ANIM_VARIANTS, BORDER, CARD, CU, HINT, TEXT } from "../../parts/wizardStyle";
import { FASE_OPTIONS } from "../../parts/faseOptions";
import { useWizard } from "../../WizardProvider";

/** Tabla de categorías con formato, estructura y partidos estimados. */
export default function CategoriesTable() {
  const { state: { data, structures, teams }, estimate, goToStep } = useWizard();

  return (
    <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: "24px 0" }}>
      <div style={{ padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Resumen de categorías y estructura</h3>
        <button onClick={() => goToStep("format")} style={{ background: "none", border: "none", color: CU, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}><Edit3 size={14} /> Editar estructura</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ textAlign: "left", color: HINT, borderBottom: `1px solid ${BORDER}` }}>
              <th style={{ padding: "12px 24px" }}>Categoría</th>
              <th style={{ padding: "12px 10px" }}>Equipos</th>
              <th style={{ padding: "12px 10px" }}>Formato de competencia</th>
              <th style={{ padding: "12px 10px" }}>Estructura</th>
              <th style={{ padding: "12px 10px" }}>Clasificación</th>
              <th style={{ padding: "12px 10px" }}>Partidos est.</th>
              <th style={{ padding: "12px 24px" }}>Estado</th>
            </tr>
          </thead>
          <motion.tbody
            variants={ANIM_VARIANTS.container}
            initial="hidden"
            animate="visible"
          >
            {data.categorias.map((c, ci) => {
              const categoryEstimate = estimate.categories[ci];
              const s = categoryEstimate.structure;
              const isConfig = structures[String(c.id)]?.status === "configured";
              const tCount = teams[String(c.id)]?.length || 0;
              const categoryMatches = categoryEstimate.totalMatches;

              return (
                <motion.tr
                  key={c.id}
                  variants={ANIM_VARIANTS.item}
                  style={{ borderBottom: `1px solid ${BORDER}` }}
                >
                  <td style={{ padding: "14px 24px", fontWeight: 700, color: CU, whiteSpace: "nowrap" }}>{c.nombre}</td>
                  <td style={{ padding: "14px 10px", whiteSpace: "nowrap" }}>{tCount} equipos</td>
                  <td style={{ padding: "14px 10px", whiteSpace: "nowrap" }}>{FASE_OPTIONS.find(f => f.id === s.format)?.label}</td>
                  <td style={{ padding: "14px 10px", whiteSpace: "nowrap" }}>{s.format === "grupos_playoffs" ? `${s.groupsCount} grupos` : `${s.groupLegs} vuelta(s)`}</td>
                  <td style={{ padding: "14px 10px", whiteSpace: "nowrap" }}>{s.format === "grupos_playoffs" ? `${s.qualifyPerGroup} por grupo` : "—"}</td>
                  <td style={{ padding: "14px 10px", fontWeight: 700 }}>{categoryMatches}</td>
                  <td style={{ padding: "14px 24px" }}>
                    <div style={{ fontSize: 10, fontWeight: 700, background: isConfig ? PALETTE.successDim : PALETTE.amberDim, color: isConfig ? PALETTE.success : PALETTE.amber, padding: "4px 8px", borderRadius: 6, display: "inline-flex", alignItems: "center", gap: 4 }}>
                      {isConfig ? "COMPLETA" : "FALTA CONFIG"} {isConfig && <CheckCircle size={10} />}
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </motion.tbody>
        </table>
      </div>
      <div style={{ padding: "20px 24px", borderTop: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 10, fontSize: 14, fontWeight: 700 }}>
        <BarChart2 size={18} color={CU} /> Total de partidos estimados en el torneo: <span style={{ color: TEXT }}>{estimate.totalMatches}</span>
      </div>
    </div>
  );
}
