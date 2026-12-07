"use client";

import { AlertTriangle, Plus } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import type { ImportPlan } from "../../teamImport";
import { BG, CARD, CU, BORDER, MUTED, TEXT } from "../../parts/wizardStyle";

export default function ImportConflictPanel({ plan }: { plan: ImportPlan }) {
  return <>
    <div style={{ padding: "0 32px 32px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, color: PALETTE.amber }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "#FEF9C3", display: "flex", alignItems: "center", justifyContent: "center" }}><AlertTriangle size={24} /></div>
        <div><h3 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: TEXT }}>Acción requerida</h3><p style={{ margin: 0, fontSize: 13, color: MUTED }}>Se detectaron detalles en la importación de archivos</p></div>
      </div>
      {plan.orphans.length > 0 && <div style={{ marginBottom: 24, padding: 20, background: "rgba(59, 130, 246, 0.1)", borderRadius: 16, border: "1px solid rgba(59, 130, 246, 0.2)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}><Plus size={16} color="#026AA2" /><span style={{ fontSize: 14, fontWeight: 700, color: "#3B82F6" }}>Nuevas categorías detectadas</span></div>
        <p style={{ margin: "0 0 12px", fontSize: 13, color: "#3B82F6", lineHeight: 1.5 }}>El archivo contiene equipos en categorías que no has creado. Se crearán automáticamente:</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{plan.orphans.map((orphan, i) => <span key={i} style={{ padding: "6px 12px", background: BG, borderRadius: 8, border: "1px solid rgba(59, 130, 246, 0.2)", fontSize: 12, fontWeight: 700, color: "#3B82F6" }}>{orphan}</span>)}</div>
      </div>}
      {plan.conflicts.length > 0 && <div>
        <p style={{ fontSize: 14, color: TEXT, fontWeight: 700, marginBottom: 12 }}>Equipos que ya existen ({plan.conflicts.length})</p>
        <div style={{ maxHeight: 300, overflow: "auto", background: BG, borderRadius: 12, padding: "8px 16px", border: `1px solid ${BORDER}` }}>
          {plan.conflicts.map((conflict, i) => <div key={i} style={{ fontSize: 12, padding: "12px 0", borderBottom: i < plan.conflicts.length - 1 ? `1px solid ${BORDER}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span><strong>{conflict.teamName}</strong> en <span style={{ color: CU, fontWeight: 700 }}>{conflict.category}</span></span><span style={{ fontSize: 10, padding: "2px 6px", background: CARD, borderRadius: 4, color: MUTED }}>Conflicto detectado</span>
          </div>)}
        </div>
      </div>}
    </div>
  </>;
}
