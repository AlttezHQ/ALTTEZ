"use client";

import { useWizard } from "../WizardProvider";

export default function DoneStep() {
  const { state } = useWizard();
  return <section aria-label="Torneo creado">{state.created ? `${state.created.nombre} está listo.` : "El torneo estará listo al completar el calendario."}</section>;
}
