import { CheckCircle2, Info, Shield, Users } from "lucide-react";
import type { TeamSummaryViewModel } from "../../domain/teams/teamTypes";
import styles from "./TeamsSummarySidebar.module.css";

type TeamsSummarySidebarProps = { summary: TeamSummaryViewModel };

export default function TeamsSummarySidebar({ summary }: TeamsSummarySidebarProps) {
  return (
    <section className={styles.sidebar} aria-labelledby="teams-summary-title">
      <h2 id="teams-summary-title" className={styles.heading}><Users aria-hidden="true" />Resumen</h2>
      <dl className={styles.stats}>
        <div><dt><Users aria-hidden="true" />Equipos totales</dt><dd>{summary.total}</dd></div>
        <div><dt><Shield aria-hidden="true" />Categorias</dt><dd>{summary.categories}</dd></div>
        <div><dt><CheckCircle2 aria-hidden="true" />Plantillas completas</dt><dd>{summary.completeSquads}</dd></div>
      </dl>
      <p className={styles.note}><Info aria-hidden="true" /><span>Recuerda que para el fixture cada equipo debe tener al menos 1 jugador.</span></p>
    </section>
  );
}
