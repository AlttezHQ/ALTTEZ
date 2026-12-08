import { Pencil, Trash2 } from "lucide-react";
import { Badge, Button, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../ui";
import { formatDateShort } from "../../utils/dateOnly";
import TournamentStatusBadge from "./TournamentStatusBadge";
import styles from "./TournamentsTable.module.css";

export type TournamentRow = {
  id: string;
  nombre: string;
  deporte?: string;
  formato?: string;
  estado: string;
  fechaInicio?: string;
};

type Counts = { equipos: number; partidos: number };

type TournamentsTableProps = {
  tournaments: TournamentRow[];
  counts: Map<string, Counts>;
  currentId: string | null;
  formatLabels: Record<string, string>;
  onOpen: (tournament: TournamentRow) => void;
  onEdit: (tournament: TournamentRow) => void;
  onDelete: (tournament: TournamentRow) => void;
};

export default function TournamentsTable({ tournaments, counts, currentId, formatLabels, onOpen, onEdit, onDelete }: TournamentsTableProps) {
  return (
    <Table aria-label="Lista de torneos" stickyFirstColumn stacked>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Torneo</TableHeaderCell>
          <TableHeaderCell>Estado</TableHeaderCell>
          <TableHeaderCell numeric>Equipos</TableHeaderCell>
          <TableHeaderCell numeric>Partidos</TableHeaderCell>
          <TableHeaderCell>Inicio</TableHeaderCell>
          <TableHeaderCell>Acciones</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {tournaments.map((tournament) => {
          const tournamentCounts = counts.get(tournament.id) ?? { equipos: 0, partidos: 0 };
          const isCurrent = tournament.id === currentId;
          const format = tournament.formato ? formatLabels[tournament.formato] ?? tournament.formato : null;
          return (
            <TableRow key={tournament.id}>
              <TableCell>
                <div className={styles.identity}>
                  <strong className={styles.name}>{tournament.nombre}</strong>
                  <span className={styles.meta}>{[tournament.deporte, format].filter(Boolean).join(" · ")}</span>
                  {isCurrent && <Badge tone="info">Torneo abierto</Badge>}
                </div>
              </TableCell>
              <TableCell data-label="Estado"><TournamentStatusBadge status={tournament.estado} /></TableCell>
              <TableCell numeric data-label="Equipos">{tournamentCounts.equipos}</TableCell>
              <TableCell numeric data-label="Partidos">{tournamentCounts.partidos}</TableCell>
              <TableCell data-label="Inicio">{tournament.fechaInicio ? formatDateShort(tournament.fechaInicio) : "Sin definir"}</TableCell>
              <TableCell>
                <div className={styles.actions}>
                  <Button variant="secondary" size="sm" onClick={() => onOpen(tournament)}>{isCurrent ? "Continuar" : "Abrir"}</Button>
                  <Button variant="ghost" size="sm" className={styles.iconButton} aria-label={`Editar ${tournament.nombre}`} onClick={() => onEdit(tournament)}>
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button variant="ghost" size="sm" className={styles.iconButton} aria-label={`Eliminar ${tournament.nombre}`} onClick={() => onDelete(tournament)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
