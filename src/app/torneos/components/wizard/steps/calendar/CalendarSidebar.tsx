"use client";

import { ChevronRight, Clock } from "lucide-react";
import { parseDateOnly } from "../../../../utils/dateOnly";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BORDER, BG, CARD, CU, CU_BOR, HINT, MUTED, TEXT } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";

export default function CalendarSidebar() {
  const { state, estimate, goToStep } = useWizard();
  const { data } = state;
  const totalMatches = estimate.totalMatches;
  const panel = { background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.02)" };
  const row = { display: "flex", justifyContent: "space-between", fontSize: 12 };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={panel}>
        <h3 style={{ margin: "0 0 20px", fontSize: 14, fontWeight: 700, color: TEXT }}>Resumen del calendario</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", border: `6px solid ${CU}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: TEXT, lineHeight: 1 }}>{totalMatches}</span>
            <span style={{ fontSize: 9, fontWeight: 600, color: MUTED, textAlign: "center", lineHeight: 1.1, marginTop: 2 }}>Partidos<br/>estimados</span>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            {[{ label: "Estimados", value: `${totalMatches} (100%)`, color: "#D89A2B" }, { label: "Programados", value: "0 (0%)", color: PALETTE.success }, { label: "Pendientes", value: "0 (0%)", color: BORDER }].map(item => <div key={item.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11 }}><div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 6, height: 6, borderRadius: "50%", background: item.color }} /><span style={{ color: MUTED, fontWeight: 600 }}>{item.label}</span></div><span style={{ fontWeight: 700, color: TEXT }}>{item.value}</span></div>)}
          </div>
        </div>
      </div>
      <div style={panel}>
        <h3 style={{ margin: "0 0 20px", fontSize: 14, fontWeight: 700, color: TEXT }}>Información del calendario</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[ ["Fecha inicio torneo", data.fechaInicio ? parseDateOnly(data.fechaInicio).toLocaleDateString("es-ES") : "--/--/----"], ["Fecha fin torneo", data.fechaFin ? parseDateOnly(data.fechaFin).toLocaleDateString("es-ES") : "--/--/----"], ["Duración estimada", `${estimate.durationDays} días`], ["Final proyectado", estimate.projectedEndDate ? parseDateOnly(estimate.projectedEndDate).toLocaleDateString("es-ES") : "--/--/----"], ["Promedio partidos por jornada", (totalMatches / Math.max(1, estimate.jornadas)).toFixed(1)], ["Canchas disponibles", data.numCanchas || 1] ].map(([label, value]) => <div key={label} style={row}><span style={{ color: MUTED, fontWeight: 600 }}>{label}</span><span style={{ fontWeight: 700, color: TEXT }}>{value}</span></div>)}
        </div>
      </div>
      <div style={panel}>
        <h3 style={{ margin: "0 0 20px", fontSize: 14, fontWeight: 700, color: TEXT }}>Acciones en este paso</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button onClick={() => goToStep("schedule")} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 12, background: BG, borderRadius: 12, border: `1px solid ${BORDER}`, cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={e => { e.currentTarget.style.borderColor = CU_BOR; }} onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Clock size={16} color={MUTED} /><span style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>Ajustar horarios</span></div><ChevronRight size={14} color={HINT} />
          </button>
        </div>
      </div>
    </div>
  );
}
