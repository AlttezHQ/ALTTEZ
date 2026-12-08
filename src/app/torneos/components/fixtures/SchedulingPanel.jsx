import {
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  Plus,
  User,
  X,
  Zap,
} from "lucide-react";
import { Badge, Button, Field, Input, NativeSelect, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../ui";
import styles from "./Fixtures.module.css";

function Summary({ stats }) {
  const items = [
    ["Total partidos", stats.totalMatches],
    ["Programados", stats.scheduledMatches],
    ["Sin programar", stats.pendingMatches],
    ["Fechas usadas", stats.usedDates],
  ];
  return (
    <dl className={styles.stats}>
      {items.map(([label, value]) => (
        <div className={styles.stat} key={label}>
          <dt className={styles.statLabel}>{label}</dt>
          <dd className={styles.statValue}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ResourceList({ title, icon: Icon, items, draft, placeholder, label, onDraftChange, onAdd, onRemove }) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.sectionHeading}><Icon aria-hidden="true" size={18} />{title}</h2>
      <ul className={styles.scheduleList}>
        {items.map((item) => (
          <li className={styles.scheduleItem} key={item.id}>
            <span className={styles.wrap}>{item.nombre}</span>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Quitar ${item.nombre}`}
              leadingIcon={<X aria-hidden="true" size={16} />}
              onClick={() => onRemove(item.id)}
            />
          </li>
        ))}
      </ul>
      <div className={styles.inputRow}>
        <Field label={label} className={styles.filterField}>
          <Input value={draft} placeholder={placeholder} onChange={(event) => onDraftChange(event.target.value)} />
        </Field>
        <Button
          variant="secondary"
          aria-label={`Agregar ${title.toLowerCase()}`}
          leadingIcon={<Plus aria-hidden="true" size={16} />}
          onClick={onAdd}
        />
      </div>
    </section>
  );
}

export default function SchedulingPanel({
  scheduling,
  venueDraft,
  refereeDraft,
  schedRound,
  schedFrom,
  schedTo,
  selectedMatch,
  onVenueDraftChange,
  onRefereeDraftChange,
  onRoundChange,
  onFromChange,
  onToChange,
  onOpenMatch,
  onCloseMatch,
  onAddVenue,
  onRemoveVenue,
  onAddReferee,
  onRemoveReferee,
  onScheduleRound,
  onScheduleGlobal,
}) {
  return (
    <div className={styles.panelStack}>
      <Summary stats={scheduling.stats} />
      <div className={styles.scheduleGrid}>
        <div className={styles.panelStack}>
          <section className={styles.panel}>
            <h2 className={styles.sectionHeading}><Calendar aria-hidden="true" size={18} />Calendario de partidos</h2>
            {scheduling.scheduledDates.length === 0 ? (
              <p className={styles.empty}>Sin partidos programados. Programa fechas usando las herramientas de esta vista.</p>
            ) : (
              <div className={styles.panelStack}>
                {scheduling.scheduledDates.map((dateGroup) => (
                  <section className={styles.dateGroup} key={dateGroup.key}>
                    <h3 className={styles.dateHeading}>
                      <span className={styles.dateTitle}>{dateGroup.label}</span>
                      <span className={styles.dateCount}>{dateGroup.count} partido{dateGroup.count !== 1 ? "s" : ""}</span>
                    </h3>
                    {dateGroup.matches.map((match) => (
                      <Button
                        key={match.id}
                        variant="ghost"
                        className={styles.scheduleItem}
                        onClick={() => onOpenMatch(match.raw)}
                      >
                        <span className={styles.wrap}>{match.localName} vs {match.visitaName}</span>
                        <span className={styles.dateCount}>
                          {match.hourLabel && <span><Clock aria-hidden="true" size={14} /> {match.hourLabel}</span>}
                          {match.venueLabel && <span><MapPin aria-hidden="true" size={14} /> {match.venueLabel}</span>}
                          {match.refereeLabel && <span><User aria-hidden="true" size={14} /> {match.refereeLabel}</span>}
                        </span>
                        <Badge tone={match.state.label === "Finalizado" ? "success" : "neutral"}>{match.state.label}</Badge>
                      </Button>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </section>

          <section className={styles.panel}>
            <h2 className={styles.sectionHeading}><CalendarPlus aria-hidden="true" size={18} />Programación global</h2>
            <p>Categorías: {scheduling.globalStats.categories} · Canchas: {scheduling.globalStats.venues}</p>
            <Button leadingIcon={<CalendarPlus aria-hidden="true" size={16} />} onClick={onScheduleGlobal}>
              Programar torneo completo
            </Button>
            {scheduling.scheduleReport && (
              <div className={styles.panelStack}>
              <dl className={styles.stats}>
                {[
                  ["Total", scheduling.scheduleReport.total],
                  ["Programados", scheduling.scheduleReport.scheduled],
                  ["No programados", scheduling.scheduleReport.unscheduled],
                ].map(([label, value]) => (
                  <div className={styles.stat} key={label}>
                    <dt className={styles.statLabel}>{label}</dt>
                    <dd className={styles.statValue}>{value}</dd>
                  </div>
                ))}
              </dl>
                {scheduling.scheduleReport.unscheduledMatches.length > 0 && (
                  <Table aria-label="Partidos no programados">
                    <TableHead>
                      <TableRow>
                        <TableHeaderCell>Partido</TableHeaderCell>
                        <TableHeaderCell>Ronda</TableHeaderCell>
                        <TableHeaderCell>Estado</TableHeaderCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {scheduling.scheduleReport.unscheduledMatches.map((match) => (
                        <TableRow key={match.id}>
                          <TableCell>{match.matchLabel}</TableCell>
                          <TableCell>{match.roundLabel}</TableCell>
                          <TableCell>{match.stateLabel}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            )}
          </section>
        </div>

        <div className={styles.panelStack}>
          {selectedMatch && (
            <section className={styles.panel}>
              <div className={styles.headerRow}>
                <h2 className={styles.sectionHeading}>Detalle rápido</h2>
                <Button variant="ghost" aria-label="Cerrar detalle" leadingIcon={<X aria-hidden="true" size={16} />} onClick={onCloseMatch} />
              </div>
              <strong className={styles.wrap}>{selectedMatch.localName} vs {selectedMatch.visitaName}</strong>
              <p>{selectedMatch.hourLabel} · {selectedMatch.venueLabel} · {selectedMatch.refereeLabel}</p>
              <Badge tone={selectedMatch.state.label === "Finalizado" ? "success" : "neutral"}>{selectedMatch.state.label}</Badge>
            </section>
          )}

          <ResourceList
            title="Sedes"
            icon={MapPin}
            items={scheduling.venues}
            draft={venueDraft}
            label="Nueva sede"
            placeholder="Nombre de la sede"
            onDraftChange={onVenueDraftChange}
            onAdd={onAddVenue}
            onRemove={onRemoveVenue}
          />
          <ResourceList
            title="Árbitros"
            icon={User}
            items={scheduling.referees}
            draft={refereeDraft}
            label="Nuevo árbitro"
            placeholder="Nombre del árbitro"
            onDraftChange={onRefereeDraftChange}
            onAdd={onAddReferee}
            onRemove={onRemoveReferee}
          />
          <section className={styles.panel}>
            <h2 className={styles.sectionHeading}><Zap aria-hidden="true" size={18} />Programar jornada</h2>
            <Field label="Seleccionar fecha (ronda)">
              <NativeSelect value={schedRound} onChange={(event) => onRoundChange(Number(event.target.value))}>
                {scheduling.roundsOptions.map((round) => (
                  <option key={round} value={round}>Fecha {round}</option>
                ))}
              </NativeSelect>
            </Field>
            <div className={styles.formGrid}>
              <Field label="Desde"><Input type="date" value={schedFrom} onChange={(event) => onFromChange(event.target.value)} /></Field>
              <Field label="Hasta"><Input type="date" value={schedTo} onChange={(event) => onToChange(event.target.value)} /></Field>
            </div>
            <Button leadingIcon={<Zap aria-hidden="true" size={16} />} onClick={onScheduleRound}>
              Programar fecha {schedRound}
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
