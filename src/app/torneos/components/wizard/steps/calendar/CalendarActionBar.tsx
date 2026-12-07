"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { BG, BORDER, CARD, CU, ELEV, MUTED } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";

export default function CalendarActionBar() {
  const { dispatch } = useWizard();

  return (
    <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: "20px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: ELEV }}>
      <button
        onClick={() => dispatch({ type: "goToStep", step: 5 })}
        style={{ background: BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "12px 24px", fontSize: 13, fontWeight: 700, color: MUTED, display: "flex", alignItems: "center", gap: 8, cursor: "pointer", transition: "all 0.2s" }}
        onMouseEnter={e => { e.currentTarget.style.background = BG; }}
        onMouseLeave={e => { e.currentTarget.style.background = BG; }}
      >
        <ArrowLeft size={16} /> Volver a formato
      </button>
      <button
        onClick={() => dispatch({ type: "goToStep", step: 7 })}
        style={{ background: CU, color: "#FFF", border: "none", padding: "12px 32px", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 12px rgba(181, 143, 76, 0.2)", transition: "all 0.2s" }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 15px rgba(181, 143, 76, 0.3)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(181, 143, 76, 0.2)"; }}
      >
        Continuar al resumen <ArrowRight size={16} />
      </button>
    </div>
  );
}
