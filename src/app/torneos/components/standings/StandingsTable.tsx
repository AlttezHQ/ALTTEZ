import { CircleCheck } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "../../ui";
import styles from "./StandingsTable.module.css";

export type StandingRow = {
  equipoId: string;
  nombre: string;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  gf: number;
  gc: number;
  dg: number;
  pts: number;
};

type StandingsTableProps = {
  rows: StandingRow[];
  qualifiedCount: number | null;
  label: string;
};

const COLUMNS = ["PJ", "PG", "PE", "PP", "GF", "GC", "DG", "PTS"] as const;

export default function StandingsTable({ rows, qualifiedCount, label }: StandingsTableProps) {
  return (
    <Table aria-label={label} stickyFirstColumn className={styles.table}>
      <TableHead>
        <TableRow>
          <TableHeaderCell className={styles.position} numeric>#</TableHeaderCell>
          <TableHeaderCell>Equipo</TableHeaderCell>
          {COLUMNS.map((column) => <TableHeaderCell key={column} numeric>{column}</TableHeaderCell>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row, index) => {
          const qualified = qualifiedCount !== null && index < qualifiedCount;
          return (
            <TableRow key={row.equipoId}>
              <TableHeaderCell scope="row" className={styles.position} numeric>
                <span className={styles.positionValue}>{index + 1}</span>
                {qualified && (
                  <span className={styles.qualified}>
                    <CircleCheck aria-hidden="true" size={14} />
                    <span>Clasificado</span>
                  </span>
                )}
              </TableHeaderCell>
              <TableCell className={styles.team}>{row.nombre}</TableCell>
              {[row.pj, row.pg, row.pe, row.pp, row.gf, row.gc, row.dg, row.pts].map((value, columnIndex) => (
                <TableCell key={`${row.equipoId}-${COLUMNS[columnIndex]}`} numeric>{value}</TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
