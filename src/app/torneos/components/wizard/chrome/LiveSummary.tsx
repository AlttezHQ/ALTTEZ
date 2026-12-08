import { formatDateShort } from "../../../utils/dateOnly";
import { ChevronDown } from "lucide-react";
import type { WizardEstimate } from "../../../utils/wizardEstimate";
import type { WizardSummary } from "../state/derived";
import type { WizardState } from "../state/types";
import styles from "../WizardChrome.module.css";

function dateLabel(date: string): string {
  return date ? formatDateShort(date) : "Por definir";
}

function SummaryContent({ state, summary, estimate, headingId }: Props & { headingId: string }) {
  const { data } = state;
  const missing: string[] = [];
  if (!data.nombre.trim()) missing.push("Nombre del torneo");
  if (!data.deporte.trim()) missing.push("Deporte");
  if (!data.fechaInicio) missing.push("Fecha de inicio");
  if (!data.fechaFin) missing.push("Fecha de fin");
  if (data.categorias.length === 0) missing.push("Al menos una categoría");
  else if (data.categorias.some(category => (state.teams[String(category.id)]?.length ?? 0) < 2)) missing.push("Dos equipos como mínimo por categoría");
  if (data.categorias.length > 0 && data.categorias.some(category => state.structures[String(category.id)]?.status !== "configured")) {
    missing.push("Formato de juego para cada categoría");
  }
  if (!data.horarios.some(day => day.activo)) missing.push("Un día de juego");
  if (estimate.totalMatches > 0 && !estimate.projectedEndDate) missing.push("Horarios con capacidad para completar los partidos");
  if (summary.requiredCompleted < summary.requiredTotal && missing.length === 0) {
    missing.push(...summary.items.filter(item => !item.complete).map(item => item.label));
  }

  const facts = [
    ["Fechas", `${dateLabel(data.fechaInicio)} – ${dateLabel(data.fechaFin)}`],
    ["Categorías", String(data.categorias.length)],
    ["Equipos", `${summary.totalLoaded} de ${summary.totalExpected}`],
    ["Partidos estimados", String(estimate.totalMatches)],
    ["Jornadas", String(estimate.jornadas)],
    ["Fin estimado", dateLabel(estimate.projectedEndDate ?? "")],
  ];

  return (
    <>
      <div className={styles.summaryHeading}>
        <p className={styles.eyebrow}>Resumen en vivo</p>
        <h2 id={headingId}>{data.nombre.trim() || "Tu torneo"}</h2>
        <p className={styles.sport}>{data.deporte.trim() || "Deporte por definir"}</p>
      </div>
      <dl className={styles.summaryFacts}>
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <section className={styles.missingSection} aria-labelledby={`${headingId}-missing`}>
        <h3 id={`${headingId}-missing`}>Qué falta</h3>
        {missing.length ? (
          <ul>{missing.map(item => <li key={item}>{item}</li>)}</ul>
        ) : (
          <p className={styles.allSet}>Lo necesario para continuar ya está listo.</p>
        )}
      </section>
    </>
  );
}

type Props = {
  state: WizardState;
  summary: WizardSummary;
  estimate: WizardEstimate;
};

export function LiveSummary(props: Props) {
  return (
    <>
      <details className={styles.mobileSummary}>
        <summary>
          <span>Resumen en vivo</span>
          <span className={styles.summaryName}>{props.state.data.nombre.trim() || "Tu torneo"}</span>
          <ChevronDown size={17} className={styles.summaryChevron} aria-hidden="true" />
        </summary>
        <div className={styles.mobileSummaryContent}>
          <SummaryContent {...props} headingId="wizard-summary-mobile" />
        </div>
      </details>
      <section className={styles.summaryRail} aria-labelledby="wizard-summary-desktop">
        <SummaryContent {...props} headingId="wizard-summary-desktop" />
      </section>
    </>
  );
}
