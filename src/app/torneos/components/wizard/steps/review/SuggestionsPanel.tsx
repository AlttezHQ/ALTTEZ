"use client";

import { motion } from "framer-motion";
import { Sparkles, Wand2 } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { HINT, TEXT } from "../../parts/wizardStyle";
import type { Suggestion } from "./suggestion";

interface SuggestionsPanelProps {
  suggestions: Suggestion[];
  isOverdue: boolean;
  onApply: (suggestions: Suggestion[]) => void;
}

/** Recomendaciones del asistente para que el torneo quepa en las fechas o termine antes. */
export default function SuggestionsPanel({ suggestions, isOverdue, onApply }: SuggestionsPanelProps) {
  return (
    <div style={{ marginTop: 20, padding: 16, background: isOverdue ? PALETTE.dangerDim : PALETTE.amberDim, borderRadius: 16, border: `1.5px solid ${isOverdue ? PALETTE.dangerBorder : PALETTE.amberBorder}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: isOverdue ? PALETTE.danger : PALETTE.amber, fontWeight: 700, fontSize: 13, marginBottom: 12 }}>
        <Sparkles size={16} /> {isOverdue ? "ASISTENTE INTELIGENTE" : "OPORTUNIDAD DE OPTIMIZACIÓN"}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
        {suggestions.map((s, idx) => (
          <div key={idx} style={{ display: "flex", gap: 10 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: isOverdue ? PALETTE.danger : PALETTE.amber, marginTop: 6, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{s.text}</div>
              <div style={{ fontSize: 10, color: HINT }}>Impacto: {s.impact}</div>
            </div>
          </div>
        ))}
      </div>
      <motion.button
        whileHover={{ scale: 1.02, filter: "brightness(1.1)" }}
        whileTap={{ scale: 0.98 }}
        animate={{
          boxShadow: ["0px 0px 0px 0px rgba(216, 154, 43, 0.4)", "0px 0px 0px 10px rgba(216, 154, 43, 0)"],
        }}
        transition={{
          repeat: Infinity,
          duration: 2,
        }}
        onClick={() => onApply(suggestions)}
        style={{ width: "100%", background: isOverdue ? PALETTE.danger : "#D89A2B", color: "#FFF", border: "none", borderRadius: 12, padding: "14px 0", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "all 0.2s" }}
      >
        <Wand2 size={16} /> Utilizar recomendaciones
      </motion.button>
    </div>
  );
}
