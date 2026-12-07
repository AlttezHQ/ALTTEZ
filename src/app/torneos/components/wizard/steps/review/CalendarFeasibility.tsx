"use client";

import { PALETTE } from "../../../../../../shared/tokens/palette";
import { getFeasibilitySuggestions, isProjectionOverdue } from "../../../../utils/tournamentAlgorithms";
import { CU } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";
import RefereeCoverage from "./RefereeCoverage";
import SuggestionsPanel from "./SuggestionsPanel";
import SummaryRow from "./SummaryRow";
import type { Suggestion } from "./suggestion";

interface CalendarFeasibilityProps {
  onApplySuggestions: (suggestions: Suggestion[]) => void;
}

/** Capacidad semanal, final proyectado, cobertura de árbitros y recomendaciones. */
export default function CalendarFeasibility({ onApplySuggestions }: CalendarFeasibilityProps) {
  const { state: { data }, estimate } = useWizard();
  const suggestions: Suggestion[] = getFeasibilitySuggestions(data, estimate);
  const isOverdue = isProjectionOverdue(estimate, data.fechaFin);

  return (
    <>
      <SummaryRow lab="Capacidad / semana" val={estimate.weeklyCapacity} />
      <SummaryRow lab="Duración estimada" val={Number.isFinite(estimate.estimatedWeeks) ? `${estimate.estimatedWeeks} semanas` : "Sin capacidad"} />
      <SummaryRow lab="Final proyectado" val={<span style={{ color: isOverdue ? PALETTE.danger : CU, fontWeight: 700 }}>{estimate.projectedEndDate ?? "—"}</span>} />
      <RefereeCoverage />
      {suggestions.length > 0 && (
        <SuggestionsPanel suggestions={suggestions} isOverdue={isOverdue} onApply={onApplySuggestions} />
      )}
    </>
  );
}
