"use client";

import { AlertCircle, CheckCircle } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BG, BORDER, CARD, MUTED } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";
import CheckItem from "./CheckItem";

/** Lista de requisitos para crear el torneo y el veredicto final. */
export default function ValidationChecklist() {
  const { state: { data, structures }, summary: { totalLoaded, totalExpected } } = useWizard();
  const allConfigured = data.categorias.every(c => structures[String(c.id)]?.status === "configured");
  const teamsComplete = totalLoaded >= totalExpected && totalExpected > 0;
  const isReady = Boolean(data.nombre) && allConfigured && teamsComplete;
  const verdictBorder = isReady ? PALETTE.successBorder : PALETTE.amberBorder;

  return (
    <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 24 }}>
       <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 600 }}>Checklist de validación</h3>
       <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <CheckItem
            label="Información básica"
            sub="Nombre, deporte, fechas, sede y organizador."
            status={data.nombre && data.fechaInicio && data.fechaFin ? "success" : "error"}
          />
          <CheckItem
            label="Categorías creadas"
            sub={`${data.categorias.length} categorías configuradas.`}
            status={data.categorias.length > 0 ? "success" : "error"}
          />
          <CheckItem
            label="Estructura definida"
            sub={allConfigured ? "Todos los formatos asignados." : "Faltan estructuras por configurar."}
            status={allConfigured ? "success" : "warning"}
          />
          <CheckItem
            label="Equipos cargados"
            sub={teamsComplete ? "Todos los equipos asignados." : `Faltan ${Math.max(0, totalExpected - totalLoaded)} equipos.`}
            status={teamsComplete ? "success" : "warning"}
          />
       </div>

       <div style={{ marginTop: 24, background: isReady ? PALETTE.successDim : PALETTE.amberDim, borderRadius: 20, border: `1px solid ${verdictBorder}`, padding: 20, display: "flex", gap: 16 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: BG, border: `1px solid ${verdictBorder}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {isReady ? <CheckCircle size={20} color={PALETTE.success} /> : <AlertCircle size={20} color={PALETTE.amber} />}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{isReady ? "Todo está listo" : "Revisión pendiente"}</div>
          <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{isReady ? "Puedes crear el torneo y comenzar con la generación del fixture." : "Resuelve las advertencias del checklist para evitar errores."}</div>
        </div>
      </div>
    </div>
  );
}
