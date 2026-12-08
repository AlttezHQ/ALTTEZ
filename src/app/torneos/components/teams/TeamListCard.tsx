import Image from "next/image";
import type { TeamCardViewModel } from "../../domain/teams/teamTypes";
import TeamActionsMenu from "./TeamActionsMenu";
import TeamStatusBadge from "./TeamStatusBadge";
import type { TeamAction } from "./TeamActionsMenu";
import styles from "./TeamListCard.module.css";

type TeamListCardProps = { team: TeamCardViewModel; onAction: (id: string, action: TeamAction) => void };

export default function TeamListCard({ team, onAction }: TeamListCardProps) {
  return (
    <article className={styles.row}>
      <div className={styles.identity}>
        <div className={styles.logo}>{team.logo ? <Image src={team.logo} alt={`Escudo de ${team.name}`} width={40} height={40} unoptimized /> : team.name.charAt(0)}</div>
        <div className={styles.copy}>
          <h3 className={styles.name} title={team.name}>{team.name}</h3>
          <p className={styles.meta}>{team.category} · {team.playersCount} jugadores</p>
        </div>
      </div>
      <div className={styles.actions}>
        <TeamStatusBadge status={team.status} />
        <TeamActionsMenu teamId={team.id} teamName={team.name} onAction={onAction} />
      </div>
    </article>
  );
}
