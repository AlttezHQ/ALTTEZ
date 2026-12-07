"use client";

import { AlertCircle, CheckCircle, Users } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BORDER, CARD, CU } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";
import CalendarFeasibility from "./CalendarFeasibility";
import SummaryRow from "./SummaryRow";
import TeamsByCategory from "./TeamsByCategory";
import type { Suggestion } from "./suggestion";

interface TeamsSummaryProps {
  onApplySuggestions: (suggestions: Suggestion[]) => void;
}

/** Totales del torneo, viabilidad del calendario y equipos cargados por categoría. */
export default function TeamsSummary({ onApplySuggestions }: TeamsSummaryProps) {
  const { state: { data }, estimate, summary: { totalLoaded, totalExpected } } = useWizard();
  const isFull = totalLoaded >= totalExpected;

  return (
    <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 24 }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center", gap: 10 }}><Users size={18} color={CU} /> Resumen de equipos</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
        <SummaryRow lab="Categorías" val={data.categorias.length} />
        <SummaryRow lab="Equipos cargados" val={totalLoaded} />
        <SummaryRow lab="Árbitros registrados" val={data.arbitros.length} />
        <SummaryRow lab="Total partidos" val={estimate.totalMatches} />
        <CalendarFeasibility onApplySuggestions={onApplySuggestions} />
      </div>
      <div style={{ padding: 16, background: isFull ? PALETTE.successDim : PALETTE.amberDim, borderRadius: 12, border: `1px solid ${isFull ? PALETTE.successBorder : PALETTE.amberBorder}`, display: "flex", gap: 10, marginBottom: 24 }}>
        {isFull ? <CheckCircle size={18} color={PALETTE.success} /> : <AlertCircle size={18} color="#E87C2E" />}
        <p style={{ margin: 0, fontSize: 12, color: isFull ? PALETTE.success : PALETTE.amber, fontWeight: 600 }}>
          {isFull ? "Todos los equipos requeridos están cargados correctamente." : `Faltan cargar ${totalExpected - totalLoaded} equipos para completar las categorías.`}
        </p>
      </div>
      <TeamsByCategory />
    </div>
  );
}
