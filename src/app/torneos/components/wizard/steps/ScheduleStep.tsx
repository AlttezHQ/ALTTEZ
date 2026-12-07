"use client";

import { useWizard } from "../WizardProvider";

export default function ScheduleStep() {
  const { state } = useWizard();
  return <section aria-label="Horarios">Configura los horarios del torneo. {state.data.horarios.filter(day => day.activo).length} días activos.</section>;
}
