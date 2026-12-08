import { useState } from "react";
import { ChevronDown, Clock } from "lucide-react";
import { Badge } from "../../ui";
import type { StandingRow } from "./StandingsTable";
import StandingsTable from "./StandingsTable";
import styles from "./GroupStandings.module.css";

type GroupMatch = {
  id: string;
  grupo?: string | null;
  fase: string;
  equipoLocalId?: string | null;
  equipoVisitaId?: string | null;
  estado: string;
  golesLocal?: number | null;
  golesVisita?: number | null;
  fechaHora?: string | null;
};

type Team = { id: string; nombre: string };

type GroupStandingsProps = {
  label: string;
  rows: StandingRow[];
  matches: GroupMatch[];
  teams: Team[];
  qualifyCount: number;
  defaultOpen?: boolean;
};

function formatMatchDate(value: string) {
  return new Date(value).toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
}

export default function GroupStandings({ label, rows, matches, teams, qualifyCount, defaultOpen = true }: GroupStandingsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const groupMatches = matches.filter((match) => match.grupo === label && match.fase === "grupos");
  const played = groupMatches.filter((match) => match.estado === "finalizado").length;
  const teamName = (id?: string | null) => teams.find((team) => team.id === id)?.nombre ?? "TBD";

  return (
    <section className={styles.group} aria-labelledby={`group-${label}`}>
      <h2 className={styles.heading}>
        <button
          className={styles.toggle}
          type="button"
          aria-expanded={open}
          aria-controls={`group-content-${label}`}
          onClick={() => setOpen((previous) => !previous)}
        >
          <span className={styles.groupMark} aria-hidden="true">{label}</span>
          <span className={styles.headingText}>
            <span className={styles.groupName} id={`group-${label}`}>Grupo {label}</span>
            <span className={styles.summary}>{rows.length} equipos · {played}/{groupMatches.length} partidos jugados</span>
          </span>
          {played === groupMatches.length && groupMatches.length > 0 && <Badge tone="success">Finalizado</Badge>}
          <ChevronDown className={open ? styles.chevronOpen : styles.chevron} size={18} aria-hidden="true" />
        </button>
      </h2>
      {open && (
        <div className={styles.content} id={`group-content-${label}`}>
          <StandingsTable rows={rows} qualifiedCount={qualifyCount} label={`Posiciones del grupo ${label}`} />
          {groupMatches.length > 0 && (
            <section className={styles.matches} aria-labelledby={`matches-${label}`}>
              <h3 className={styles.matchesTitle} id={`matches-${label}`}>Partidos del grupo</h3>
              <ul className={styles.matchList}>
                {groupMatches.map((match) => {
                  const done = match.estado === "finalizado";
                  return (
                    <li className={styles.match} key={match.id}>
                      <span className={styles.teamName}>{teamName(match.equipoLocalId)}</span>
                      <span className={done ? styles.score : styles.pendingScore}>
                        {done ? `${match.golesLocal} - ${match.golesVisita}` : "vs"}
                      </span>
                      <span className={styles.teamName}>{teamName(match.equipoVisitaId)}</span>
                      {match.fechaHora && (
                        <time className={styles.date} dateTime={match.fechaHora}>
                          <Clock size={14} aria-hidden="true" />
                          {formatMatchDate(match.fechaHora)}
                        </time>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      )}
    </section>
  );
}
