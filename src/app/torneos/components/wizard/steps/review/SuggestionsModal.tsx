"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles, X } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BG, BORDER, CARD, ELEV, HINT, MUTED, TEXT } from "../../parts/wizardStyle";
import { estimateFor } from "../../state/derived";
import { useWizard } from "../../WizardProvider";
import type { Suggestion } from "./suggestion";

interface SuggestionsModalProps {
  suggestions: Suggestion[];
  onClose: () => void;
}

/** Deja elegir qué recomendaciones del asistente se aplican a los datos del torneo. */
export default function SuggestionsModal({ suggestions, onClose }: SuggestionsModalProps) {
  const { state: { teams, structures }, dispatch } = useWizard();
  const [checked, setChecked] = useState(() => new Set(suggestions.map((_, idx) => idx)));

  const toggle = (idx: number) => setChecked(prev => {
    const next = new Set(prev);
    if (!next.delete(idx)) next.add(idx);
    return next;
  });

  const apply = () => {
    const selected = suggestions.filter((_, idx) => checked.has(idx));

    dispatch({
      type: "updateData",
      updater: prevData => {
        const nextData = { ...prevData };

        selected.forEach(s => {
          if (s.action === "agregar_canchas" && s.value !== undefined) {
            nextData.numCanchas = s.value;
          }

          if (s.action === "activar_dias") {
            const hCopy = [...nextData.horarios];
            const inactiveIdx = hCopy.findIndex(h => !h.activo);
            if (inactiveIdx !== -1) {
              hCopy[inactiveIdx] = { ...hCopy[inactiveIdx], activo: true };
              nextData.horarios = hCopy;
            }
          }
        });

        // La fecha final va al último: depende de las canchas y días ya aplicados.
        if (selected.some(s => s.action === "ajustar_fecha")) {
          nextData.fechaFin = estimateFor(nextData, teams, structures).projectedEndDate ?? nextData.fechaFin;
        }

        return nextData;
      },
    });
    if (selected.some(s => s.action === "ir_a_paso_4")) dispatch({ type: "goToStep", step: "schedule" });
    onClose();
  };

  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", zIndex: 2500, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ background: BG, borderRadius: 28, padding: 32, width: 500, boxShadow: ELEV }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: PALETTE.dangerDim, display: "flex", alignItems: "center", justifyContent: "center" }}><Sparkles size={20} color={PALETTE.danger} /></div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Optimizar torneo</h3>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} color={MUTED} /></button>
        </div>

        <p style={{ fontSize: 13, color: MUTED, lineHeight: 1.5, marginBottom: 24 }}>Selecciona las mejoras que deseas aplicar automáticamente para garantizar la viabilidad de tu torneo:</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32 }}>
          {suggestions.map((s, idx) => (
            <div key={idx} style={{ padding: 16, border: `1.5px solid ${BORDER}`, borderRadius: 16, display: "flex", alignItems: "center", gap: 16, background: CARD }}>
              <input
                type="checkbox"
                checked={checked.has(idx)}
                onChange={() => toggle(idx)}
                id={`sug-${idx}`}
                style={{ width: 18, height: 18, cursor: "pointer", accentColor: PALETTE.danger }}
              />
              <label htmlFor={`sug-${idx}`} style={{ flex: 1, cursor: "pointer" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>{s.text}</div>
                <div style={{ fontSize: 11, color: HINT }}>{s.impact}</div>
              </label>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={onClose} style={{ flex: 1, height: 48, borderRadius: 12, border: `1px solid ${BORDER}`, background: BG, fontWeight: 700, cursor: "pointer" }}>Cancelar</button>
          <button
            onClick={apply}
            style={{ flex: 2, height: 48, borderRadius: 12, border: "none", background: PALETTE.danger, color: "#FFF", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}
          >
            <Check size={18} /> Aplicar seleccionadas
          </button>
        </div>
      </motion.div>
    </div>
  );
}
