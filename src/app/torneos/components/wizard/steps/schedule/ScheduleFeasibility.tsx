"use client";

import { useState } from "react";
import { Button, Checkbox, Dialog, DialogFooter, Notice } from "../../../../ui";
import { formatDateShort } from "../../../../utils/dateOnly";
import { pluralize } from "../../../../utils/textFormat";
import { getFeasibilitySuggestions, isProjectionOverdue } from "../../../../utils/tournamentAlgorithms";
import { estimateFor } from "../../state/derived";
import { useWizard } from "../../WizardProvider";
import type { WizardEstimate } from "../../../../utils/wizardEstimate";
import type { WizardData } from "../../state/types";
import type { Suggestion } from "./suggestion";
import { applyFeasibilitySuggestions } from "./scheduleHelpers";
import styles from "./ScheduleFeasibility.module.css";

export function FeasibilityNotice({ overdue, estimate, hasSuggestions, onAdjust }: {
  overdue: boolean;
  estimate: WizardEstimate;
  hasSuggestions: boolean;
  onAdjust: () => void;
}) {
  if (!overdue) return estimate.projectedEndDate ? <p className={styles.onTime}>La fecha estimada está dentro del plazo elegido.</p> : null;
  return <Notice tone="warning" title="El torneo terminaría después de la fecha elegida">
    <p>Con esta disponibilidad, el último partido se estima para {estimate.projectedEndDate ? formatDateShort(estimate.projectedEndDate) : "más adelante"}. Puedes ajustar la planificación.</p>
    {hasSuggestions && <Button variant="secondary" onClick={onAdjust}>Ajustar para que alcance</Button>}
  </Notice>;
}

export default function ScheduleFeasibility() {
  const { state, dispatch } = useWizard();
  const estimate = estimateFor(state.data, state.teams, state.structures);
  const noCapacity = estimate.weeklyCapacity === 0;
  const overdue = isProjectionOverdue(estimate, state.data.fechaFin);
  const suggestions = getFeasibilitySuggestions(state.data, estimate) as Suggestion[];
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(() => new Set());

  const openSuggestions = () => {
    setSelected(new Set(suggestions.map((_, index) => index)));
    setOpen(true);
  };
  const apply = () => {
    const chosen = suggestions.filter((_, index) => selected.has(index));
    dispatch({ type: "updateData", updater: (data: WizardData) => applyFeasibilitySuggestions(
      data,
      chosen,
      updated => estimateFor(updated, state.teams, state.structures).projectedEndDate,
    ) });
    if (chosen.some(suggestion => suggestion.action === "cambiar_formato")) dispatch({ type: "goToStep", step: "format" });
    setOpen(false);
  };

  return <section className={styles.section} aria-labelledby="capacity-title">
    <h3 id="capacity-title">¿Alcanza el tiempo?</h3>
    <div className={styles.metrics}>
      <p><strong>{estimate.weeklyCapacity}</strong><span>{pluralize(estimate.weeklyCapacity, "partido por semana", "partidos por semana")}</span></p>
      <p><strong>{estimate.jornadas}</strong><span>{pluralize(estimate.jornadas, "jornada necesaria", "jornadas necesarias")}</span></p>
      <p><strong>{estimate.projectedEndDate ? formatDateShort(estimate.projectedEndDate) : "—"}</strong><span>fin estimado</span></p>
    </div>
    {noCapacity
      ? <p className={styles.onTime}>Sin días de juego activos no se puede calcular la fecha de fin. Activa al menos un día arriba.</p>
      : <FeasibilityNotice overdue={overdue} estimate={estimate} hasSuggestions={suggestions.length > 0} onAdjust={openSuggestions} />}
    <Dialog open={open} onOpenChange={setOpen} title="Ajustar la planificación" description="Elige qué cambios quieres aplicar.">
      <div className={styles.suggestions}>
        {suggestions.map((suggestion, index) => <Checkbox key={`${suggestion.action}-${index}`} checked={selected.has(index)} onCheckedChange={checked => setSelected(previous => {
          const next = new Set(previous);
          if (checked === true) next.add(index); else next.delete(index);
          return next;
        })} label={suggestion.text} description={suggestion.impact} />)}
      </div>
      <DialogFooter><Button variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={apply}>Aplicar cambios</Button></DialogFooter>
    </Dialog>
  </section>;
}
