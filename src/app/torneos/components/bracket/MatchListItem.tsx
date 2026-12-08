import { CircleCheck } from "lucide-react";
import { Badge } from "../../ui";
import styles from "./MatchListItem.module.css";

import type { KnockoutMatch, KnockoutTeam } from "./types";

type MatchListItemProps = {
  match: KnockoutMatch;
  teams: KnockoutTeam[];
  onRegisterResult: (match: KnockoutMatch) => void;
};


export default function MatchListItem({ match, teams, onRegisterResult }: MatchListItemProps) {
  const local = teams.find((team) => team.id === match.equipoLocalId);
  const visitor = teams.find((team) => team.id === match.equipoVisitaId);
  const isDone = match.estado === "finalizado";
  const canRegister = Boolean(local && visitor && !isDone);
  const localWins = isDone && (match.golesLocal ?? 0) > (match.golesVisita ?? 0);
  const visitorWins = isDone && (match.golesVisita ?? 0) > (match.golesLocal ?? 0);
  const content = (
    <>
      <span className={localWins ? styles.winner : styles.team}>{local?.nombre ?? "TBD"}</span>
      <span className={styles.score}>
        {isDone ? `${match.golesLocal} - ${match.golesVisita}` : "vs"}
      </span>
      <span className={visitorWins ? styles.winner : styles.team}>{visitor?.nombre ?? "TBD"}</span>
      {isDone && <Badge tone="success" icon={<CircleCheck />}>Finalizado</Badge>}
      {!isDone && <span className={styles.pending}>Pendiente</span>}
    </>
  );

  return (
    <li className={styles.item}>
      {canRegister ? (
        <button
          type="button"
          className={styles.registerButton}
          aria-label={`Registrar resultado: ${local?.nombre} contra ${visitor?.nombre}`}
          onClick={() => onRegisterResult(match)}
        >
          {content}
        </button>
      ) : (
        <div className={styles.staticMatch}>{content}</div>
      )}
    </li>
  );
}
