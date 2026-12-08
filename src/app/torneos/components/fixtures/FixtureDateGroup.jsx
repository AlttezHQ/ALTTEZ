import { Calendar, ChevronDown } from "lucide-react";
import { Badge, Button, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../ui";
import styles from "./Fixtures.module.css";

function stateTone(label) {
  const value = label.toLowerCase();
  if (value.includes("finaliz")) return "success";
  if (value.includes("aplaz")) return "warning";
  if (value.includes("curso")) return "info";
  return "neutral";
}

export default function FixtureDateGroup({ group, onToggle, onOpenMatch }) {
  return (
    <section className={styles.dateGroup} aria-label={group.label}>
      <Button
        variant="ghost"
        className={styles.dateToggle}
        aria-expanded={group.isExpanded}
        onClick={() => onToggle(group.key)}
      >
        <ChevronDown aria-hidden="true" size={18} />
        <span className={styles.dateHeading}>
          <Calendar aria-hidden="true" size={16} />
          <span className={styles.dateTitle}>{group.label}</span>
        </span>
        <span className={styles.dateCount}>{group.count} partidos</span>
      </Button>
      {group.isExpanded && (
        <div className={styles.tableWrap}>
          <Table aria-label={`Partidos del ${group.label}`} className={styles.matchTable}>
            <colgroup>
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
            </colgroup>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Hora</TableHeaderCell>
                <TableHeaderCell>Cancha</TableHeaderCell>
                <TableHeaderCell>Local</TableHeaderCell>
                <TableHeaderCell>Resultado</TableHeaderCell>
                <TableHeaderCell>Visitante</TableHeaderCell>
                <TableHeaderCell>Estado</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {group.matches.map((match) => (
                <TableRow
                  key={match.id}
                  className={styles.matchRow}
                  tabIndex={0}
                  aria-label={`Abrir partido ${match.localName} contra ${match.visitaName}`}
                  onClick={(event) => {
                    event.currentTarget.focus();
                    onOpenMatch(match.raw, event.currentTarget);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpenMatch(match.raw, event.currentTarget);
                    }
                  }}
                >
                  <TableCell className={styles.time}>{match.hourLabel}</TableCell>
                  <TableCell>{match.venueLabel}</TableCell>
                  <TableCell>
                    <span className={styles.teamName} title={match.localName}>{match.localName}</span>
                  </TableCell>
                  <TableCell className={styles.result}>{match.resultLabel}</TableCell>
                  <TableCell>
                    <span className={styles.teamName} title={match.visitaName}>{match.visitaName}</span>
                  </TableCell>
                  <TableCell className={styles.status}>
                    <Badge tone={stateTone(match.state.label)}>{match.state.label}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
