import Image from "next/image";
import { Users } from "lucide-react";
import { EmptyState, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../ui";
import type { TeamCardViewModel } from "../../domain/teams/teamTypes";
import TeamActionsMenu from "./TeamActionsMenu";
import type { TeamAction } from "./TeamActionsMenu";
import TeamListCard from "./TeamListCard";
import TeamStatusBadge from "./TeamStatusBadge";
import styles from "./TeamsTable.module.css";

const TABLE_HEADERS = ["Escudo", "Equipo", "Categoria", "Delegado", "Jugadores", "Estado", "Acciones"];
type TeamsTableProps = { teams: TeamCardViewModel[]; onAction: (id: string, action: TeamAction) => void };

export default function TeamsTable({ teams, onAction }: TeamsTableProps) {
  return (
    <section className={styles.section} aria-labelledby="teams-list-title">
      <h2 id="teams-list-title" className={styles.heading}>Listado de equipos</h2>
      {teams.length ? <>
        <div className={styles.mobileList}>{teams.map((team) => <TeamListCard key={team.id} team={team} onAction={onAction} />)}</div>
        <div className={styles.desktopTable}>
          <Table aria-label="Listado de equipos" className={styles.table}>
            <TableHead><TableRow>{TABLE_HEADERS.map((header) => <TableHeaderCell key={header}>{header}</TableHeaderCell>)}</TableRow></TableHead>
            <TableBody>{teams.map((team) => <TableRow key={team.id}>
              <TableCell><div className={styles.logo}>{team.logo ? <Image src={team.logo} alt={`Escudo de ${team.name}`} width={36} height={36} unoptimized /> : team.name.charAt(0)}</div></TableCell>
              <TableCell className={styles.teamName} title={team.name}>{team.name}</TableCell>
              <TableCell>{team.category}</TableCell>
              <TableCell className={styles.contact}>{team.contact}</TableCell>
              <TableCell numeric>{team.playersCount}</TableCell>
              <TableCell><TeamStatusBadge status={team.status} /></TableCell>
              <TableCell><TeamActionsMenu teamId={team.id} teamName={team.name} onAction={onAction} /></TableCell>
            </TableRow>)}</TableBody>
          </Table>
        </div>
      </> : <EmptyState icon={<Users />} title="No hay equipos registrados." description="Comienza agregando uno nuevo." />}
    </section>
  );
}
