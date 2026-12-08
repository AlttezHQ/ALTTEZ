import { Badge, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../ui";
import styles from "./Fixtures.module.css";

export default function StandingsPanel({ rows }) {
  return (
    <Table aria-label="Tabla de posiciones">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Posición</TableHeaderCell>
          <TableHeaderCell>Equipo</TableHeaderCell>
          <TableHeaderCell numeric>PJ</TableHeaderCell>
          <TableHeaderCell numeric>PG</TableHeaderCell>
          <TableHeaderCell numeric>PE</TableHeaderCell>
          <TableHeaderCell numeric>PP</TableHeaderCell>
          <TableHeaderCell numeric>DG</TableHeaderCell>
          <TableHeaderCell numeric>PTS</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={row.equipoId}>
            <TableCell numeric>{index + 1}</TableCell>
            <TableCell><span className={styles.teamName} title={row.nombre}>{row.nombre}</span></TableCell>
            <TableCell numeric>{row.pj}</TableCell>
            <TableCell numeric>{row.pg}</TableCell>
            <TableCell numeric>{row.pe}</TableCell>
            <TableCell numeric>{row.pp}</TableCell>
            <TableCell numeric>{row.dg > 0 ? `+${row.dg}` : row.dg}</TableCell>
            <TableCell numeric><Badge tone="info">{row.pts}</Badge></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
