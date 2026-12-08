import { Calendar, CalendarPlus, Clock } from "lucide-react";
import { Badge, Button } from "../../ui";
import styles from "./Fixtures.module.css";

export default function FixtureStatsRail({ stats, upcomingMatches, onGoScheduling }) {
  const items = [
    { label: "Total partidos", value: stats.totalMatches },
    { label: "Jugados", value: stats.playedMatches },
    { label: "Pendientes", value: stats.pendingMatches },
    { label: "Reprogramados", value: stats.rescheduledMatches },
  ];

  return (
    <div className={styles.panelStack}>
      <section className={styles.panel} aria-labelledby="fixture-summary-title">
        <h2 className={styles.sectionHeading} id="fixture-summary-title">
          <Calendar aria-hidden="true" size={18} />
          Resumen del fixture
        </h2>
        <dl className={styles.stats}>
          {items.map(({ label, value }) => (
            <div className={styles.stat} key={label}>
              <dt className={styles.statLabel}>{label}</dt>
              <dd className={styles.statValue}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.panel} aria-labelledby="upcoming-title">
        <h2 className={styles.sectionHeading} id="upcoming-title">
          <Clock aria-hidden="true" size={18} />
          Próximos encuentros
        </h2>
        {upcomingMatches.length === 0 ? (
          <p className={styles.empty}>No hay partidos programados.</p>
        ) : (
          <div className={styles.upcomingList}>
            {upcomingMatches.map((match) => (
              <div className={styles.upcomingItem} key={match.id}>
                <div className={styles.upcomingMeta}>
                  <span>{match.dateLabel}</span>
                  <Badge tone="info">Programado</Badge>
                </div>
                <strong className={styles.wrap}>{match.localName}</strong>
                <strong className={styles.wrap}>{match.visitaName}</strong>
              </div>
            ))}
          </div>
        )}
        <Button
          variant="secondary"
          leadingIcon={<CalendarPlus aria-hidden="true" size={16} />}
          onClick={onGoScheduling}
        >
          Configurar programación
        </Button>
      </section>
    </div>
  );
}
