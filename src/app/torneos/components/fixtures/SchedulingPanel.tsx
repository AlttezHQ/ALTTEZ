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
type Resource = Record<string, unknown>;
type ScheduleMatch = {
  id: string;
  localName: string;
  visitaName: string;
  hourLabel: string;
  venueLabel: string;
  refereeLabel: string;
  state: { label: string };
  raw: Record<string, unknown>;
};
type ScheduleReportMatch = { id: string; matchLabel: string; roundLabel: string | number; stateLabel: string };
type SchedulingData = {
  stats: { totalMatches: number; scheduledMatches: number; pendingMatches: number; usedDates: number };
  scheduledDates: { key: string; label: string; count: number; matches: ScheduleMatch[] }[];
  globalStats: { categories: number; venues: number };
  roundsOptions: number[];
  venues: Resource[];
  referees: Resource[];
  scheduleReport: { total: number; scheduled: number; unscheduled: number; unscheduledMatches: ScheduleReportMatch[] } | null;
};
type SelectedMatch = {
  localName: string;
  visitaName: string;
  hourLabel: string;
  venueLabel: string;
  refereeLabel: string;
  state: { label: string };
} | null;
type SchedulingPanelProps = {
  scheduling: SchedulingData;
  venueDraft: string;
  refereeDraft: string;
  schedRound: number;
  schedFrom: string;
  schedTo: string;
  selectedMatch: SelectedMatch;
  onVenueDraftChange: (value: string) => void;
  onRefereeDraftChange: (value: string) => void;
  onRoundChange: (value: number) => void;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onOpenMatch: (match: Record<string, unknown>, opener: HTMLElement) => void;
  onCloseMatch: () => void;
  onAddVenue: () => void;
  onRemoveVenue: (id: string) => void;
  onAddReferee: () => void;
  onRemoveReferee: (id: string) => void;
  onScheduleRound: () => void;
  onScheduleGlobal: () => void;
};

function Summary({ stats }: { stats: SchedulingData["stats"] }) {
  const items = [
    { label: "Total partidos", value: stats.totalMatches },
    { label: "Programados", value: stats.scheduledMatches },
    { label: "Sin programar", value: stats.pendingMatches },
    { label: "Fechas usadas", value: stats.usedDates },
  ];
  return (
    <dl className={styles.stats}>
      {items.map(({ label, value }) => (
        <div className={styles.stat} key={label}>
          <dt className={styles.statLabel}>{label}</dt>
          <dd className={styles.statValue}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type ResourceListProps = {
  title: string;
  icon: typeof MapPin;
  items: Resource[];
  draft: string;
  placeholder: string;
  label: string;
  onDraftChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
};

function ResourceList({ title, icon: Icon, items, draft, placeholder, label, onDraftChange, onAdd, onRemove }: ResourceListProps) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.sectionHeading}><Icon aria-hidden="true" size={18} />{title}</h2>
      <ul className={styles.scheduleList}>
        {items.map((item) => {
          const id = String(item.id);
          const name = String(item.nombre);
          return (
            <li className={styles.scheduleItem} key={id}>
              <span className={styles.wrap}>{name}</span>
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Quitar ${name}`}
                leadingIcon={<X aria-hidden="true" size={16} />}
                onClick={() => onRemove(id)}
              />
            </li>
          );
        })}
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
}: SchedulingPanelProps) {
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
                      <Button key={match.id} variant="ghost" className={styles.scheduleItem} onClick={(event) => onOpenMatch(match.raw, event.currentTarget)}>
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
                    { label: "Total", value: scheduling.scheduleReport.total },
                    { label: "Programados", value: scheduling.scheduleReport.scheduled },
                    { label: "No programados", value: scheduling.scheduleReport.unscheduled },
                  ].map(({ label, value }) => (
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
                {scheduling.roundsOptions.map((round) => <option key={round} value={round}>Fecha {round}</option>)}
              </NativeSelect>
            </Field>
            <div className={styles.formGrid}>
              <Field label="Desde"><Input type="date" value={schedFrom} onChange={(event) => onFromChange(event.target.value)} /></Field>
              <Field label="Hasta"><Input type="date" value={schedTo} onChange={(event) => onToChange(event.target.value)} /></Field>
            </div>
            <Button leadingIcon={<Zap aria-hidden="true" size={16} />} onClick={onScheduleRound}>Programar fecha {schedRound}</Button>
          </section>
        </div>
      </div>
    </div>
  );
}
