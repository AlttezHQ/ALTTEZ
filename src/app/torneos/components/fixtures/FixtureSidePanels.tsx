import { BarChart2 } from "lucide-react";
import { Button } from "../../ui";
import FixtureStatsRail from "./FixtureStatsRail";
import styles from "./Fixtures.module.css";

type StandingRow = { equipoId: string; nombre: string; pj: number; dg: number; pts: number };
type FixtureStats = { totalMatches: number; playedMatches: number; pendingMatches: number; rescheduledMatches: number };
type FixtureSidePanelsProps = {
  showStats: boolean;
  stats: FixtureStats;
  upcomingMatches: unknown[];
  standings: StandingRow[];
  onGoScheduling: () => void;
  onOpenStandings: () => void;
};

export default function FixtureSidePanels({ showStats, stats, upcomingMatches, standings, onGoScheduling, onOpenStandings }: FixtureSidePanelsProps) {
  return (
    <section className={styles.sideColumn} aria-label="Resumen y tabla rápida">
      {showStats && <FixtureStatsRail stats={stats} upcomingMatches={upcomingMatches} onGoScheduling={onGoScheduling} />}
      <section className={styles.panel} aria-labelledby="quick-standings-title">
        <h2 className={styles.sectionHeading} id="quick-standings-title">
          <BarChart2 aria-hidden="true" size={18} />
          Tabla rápida
        </h2>
        {standings.slice(0, 4).map((row, index) => (
          <div className={styles.standingRow} key={row.equipoId}>
            <div className={styles.standingTeam}>
              <strong title={row.nombre}>{index + 1}. {row.nombre}</strong>
              <span className={styles.standingMeta}>PJ {row.pj} · DG {row.dg > 0 ? `+${row.dg}` : row.dg}</span>
            </div>
            <strong className={styles.result}>{row.pts}</strong>
          </div>
        ))}
        <Button variant="secondary" className={styles.actionButton} onClick={onOpenStandings}>
          Ver tabla completa
        </Button>
      </section>
    </section>
  );
}
