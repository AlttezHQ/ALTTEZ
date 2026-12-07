"use client";

import { motion } from "framer-motion";
import { ChevronRight, Info } from "lucide-react";
import { showToast } from "../../../../../../shared/ui/Toast";
import { downloadFixturePdf } from "../../exports/fixturePdf";
import { ANIM_VARIANTS, BG, BORDER, CARD, CU, CU_BOR, CU_DIM, HINT, MUTED, TEXT } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";
import PlayoffScheme from "./PlayoffScheme";
import RoundsPreview from "./RoundsPreview";

// Jornadas de enfrentamientos que muestra la vista previa del fixture; el resto se resume.
const PREVIEW_JORNADAS = 3;

/** Vista previa del fixture por categoría, con descarga del borrador y generación definitiva. */
export default function FixturePanel() {
  const { state, dispatch, estimate, fixtures, advance } = useWizard();
  const { data, structures, teams, collapsedCats } = state;

  const handleDownload = () => {
    if (!downloadFixturePdf({ data, structures, teams })) {
      showToast("No hay suficientes equipos cargados para generar un fixture.", "warning");
    }
  };

  return (
    <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 32, marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 700 }}>Fixture del Torneo</h2>
          <p style={{ margin: 0, fontSize: 14, color: MUTED }}>Previsualización de los enfrentamientos por categoría y jornada.</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleDownload}
            style={{ background: BG, border: `1.5px solid ${BORDER}`, padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer", color: TEXT, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = BG; e.currentTarget.style.borderColor = CU_BOR; }}
            onMouseLeave={e => { e.currentTarget.style.background = BG; e.currentTarget.style.borderColor = BORDER; }}
          >
            Descargar borrador
          </button>
          <button
            onClick={() => {
              showToast("¡Fixture definitivo generado! El sistema bloqueó las jornadas para este borrador.", "success");
              void advance();
            }}
            style={{ background: CU, color: "#FFF", border: "none", padding: "10px 24px", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 12px rgba(181, 143, 76, 0.2)", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 15px rgba(181, 143, 76, 0.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(181, 143, 76, 0.2)"; }}
          >
            Generar fixture definitivo
          </button>
        </div>
      </div>

      <motion.div variants={ANIM_VARIANTS.container} initial="hidden" animate="visible">
        {data.categorias.map((cat, catIndex) => {
          const key = String(cat.id);
          const categoryEstimate = estimate.categories[catIndex];
          const s = categoryEstimate.structure;
          const isCollapsed = collapsedCats[key];

          const previewRounds = fixtures[catIndex].slice(0, PREVIEW_JORNADAS);
          const remainingRounds = categoryEstimate.rounds - previewRounds.length;

          return (
            <motion.div key={cat.id} variants={ANIM_VARIANTS.item} style={{ marginBottom: 20 }}>
              {/* Category Header */}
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
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: CU }} />
                  <span style={{ fontWeight: 700, fontSize: 16 }}>{cat.nombre}</span>
                </div>
                <ChevronRight size={20} color={HINT} style={{ transform: isCollapsed ? "rotate(0deg)" : "rotate(90deg)", transition: "transform 0.3s" }} />
              </div>

              {!isCollapsed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ paddingTop: 24, paddingBottom: 10 }}>
                  {/* Info Message */}
                  <div style={{ padding: "12px 20px", background: "rgba(59, 130, 246, 0.1)", border: "1px solid rgba(59, 130, 246, 0.2)", borderRadius: 12, display: "flex", gap: 12, marginBottom: 24 }}>
                    <Info size={18} color="#2E87E8" />
                    <p style={{ margin: 0, fontSize: 13, color: "#3B82F6", lineHeight: 1.5 }}>
                      Este es un <strong>fixture tentativo</strong> generado automáticamente. Una vez creado el torneo, podrás asignar fechas, horas y canchas específicas en la sección de <strong>Gestión de Partidos</strong>.
                    </p>
                  </div>

                  <RoundsPreview format={s.format} rounds={previewRounds} remainingRounds={remainingRounds} />

                  {s.format === "grupos_playoffs" && (
                    <PlayoffScheme groupsCount={s.groupsCount} initialRound={categoryEstimate.math?.playoffStructure?.initialRound} />
                  )}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
