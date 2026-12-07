"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button, NativeSelect, Notice } from "../../../ui";
import { slotForMatch } from "../../../utils/wizardEstimate";
import { formatDateShort } from "../../../utils/dateOnly";
import { pluralize } from "../../../utils/textFormat";
import { downloadCalendarPdf } from "../exports/calendarPdf";
import { useWizard } from "../WizardProvider";
import type { WizardTeam } from "../state/types";
import { changeCalendarStartDate, filterCalendarCategories, toggleSelectedJornada } from "./calendar/model";
import styles from "./calendar/CalendarStep.module.css";


const ALL_CATEGORIES = "all";
const ROUND_BATCH_SIZE = 8;

export default function CalendarStep() {
  const { state, estimate, fixtures, update, goToStep } = useWizard();
  const [categoryId, setCategoryId] = useState(ALL_CATEGORIES);
  const [selectedJornada, setSelectedJornada] = useState(1);
  const [visibleRounds, setVisibleRounds] = useState(ROUND_BATCH_SIZE);
  const visibleCategories = filterCalendarCategories(state.data.categorias, categoryId);
  const hasTeams = Object.values(state.teams).some(teams => teams.length > 0);

  return (
    <section className={styles.root}>
      <header className={styles.header}>
        <Button variant="secondary" onClick={() => downloadCalendarPdf({ data: state.data, estimate, fixtures })}>
          <Download aria-hidden="true" size={16} /> Descargar calendario (PDF)
        </Button>
      </header>

      <div className={styles.metrics} aria-label="Resumen del calendario">
        <Metric label="Jornadas" value={pluralize(estimate.jornadas, "jornada", "jornadas")} />
        <Metric label="Partidos" value={pluralize(estimate.totalMatches, "partido", "partidos")} />
        <Metric label="Inicio" value={estimate.startDate ? formatDateShort(estimate.startDate) : "Sin fecha"} />
        <Metric label="Fin proyectado" value={estimate.projectedEndDate ? formatDateShort(estimate.projectedEndDate) : "Sin estimar"} />
      </div>

      <Notice tone="info">
        Este es un avance: el fixture se genera cuando abras el torneo en Gestión de Partidos.
      </Notice>

      <div className={styles.edits}>
        <label className={styles.dateField}>
          <span>Cambiar fecha de inicio</span>
          <input
            aria-label="Cambiar fecha de inicio"
            type="date"
            value={state.data.fechaInicio}
            onChange={event => changeCalendarStartDate(update, event.currentTarget.value)}
          />
        </label>
        <Button variant="ghost" onClick={() => goToStep("schedule")}>
          Cambiar días y horarios
        </Button>
      </div>

      {state.data.categorias.length > 0 && (
        <label className={styles.filter}>
          <span>Categoría</span>
          <NativeSelect aria-label="Filtrar por categoría" value={categoryId} onChange={event => setCategoryId(event.currentTarget.value)}>
            <option value={ALL_CATEGORIES}>Todas las categorías</option>
            {state.data.categorias.map(category => (
              <option key={category.id} value={String(category.id)}>{category.nombre}</option>
            ))}
          </NativeSelect>
        </label>
      )}

      {!hasTeams ? (
        <p className={styles.empty}>Agrega equipos en el paso Equipos para ver los cruces de ejemplo.</p>
      ) : estimate.jornadas === 0 ? (
        <p className={styles.empty}>Aún no hay suficientes equipos para proponer jornadas.</p>
      ) : (
        <div className={styles.rounds}>
          {estimate.windows.slice(0, visibleRounds).map((window, index) => {
            const jornada = index + 1;
            const expanded = selectedJornada === jornada;
            return (
              <section className={styles.round} key={jornada}>
                <button
                  className={styles.roundButton}
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setSelectedJornada(current => toggleSelectedJornada(current, jornada))}
                >
                  <span>Jornada {jornada}</span>
                  <span>{pluralize(window.matches, "partido", "partidos")}{window.start ? ` · ${formatDateShort(window.start)}` : ""}</span>
                </button>
                {expanded && (
                  <div className={styles.matches}>
                    {visibleCategories.map(({ category, categoryIndex }) => {
                      const matches = fixtures[categoryIndex]?.[index] ?? [];
                      return matches.map((match, matchIndex) => {
                        const slot = slotForMatch(estimate, jornada, categoryIndex, matchIndex);
                        return (
                          <MatchRow
                            key={`${category.id}-${String(match.home.id)}-${String(match.away.id)}`}
                            category={category.nombre}
                            match={match}
                            date={slot?.fecha ? formatDateShort(slot.fecha) : slot?.dia ?? "Sin fecha"}
                            time={slot?.inicio ?? "Sin hora"}
                            court={slot ? `Cancha ${slot.cancha}` : "Sin cancha"}
                          />
                        );
                      });
                    })}
                    {visibleCategories.every(({ categoryIndex }) => !(fixtures[categoryIndex]?.[index]?.length)) && (
                      <p className={styles.empty}>No hay partidos en esta jornada para esta categoría.</p>
                    )}
                  </div>
                )}
              </section>
            );
          })}
          {visibleRounds < estimate.windows.length && (
            <Button variant="secondary" className={styles.showMore} onClick={() => setVisibleRounds(count => Math.min(count + ROUND_BATCH_SIZE, estimate.windows.length))}>
              Mostrar {pluralize(Math.min(ROUND_BATCH_SIZE, estimate.windows.length - visibleRounds), "jornada más", "jornadas más")}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className={styles.metric}><span>{label}</span><strong>{value}</strong></div>;
}

function MatchRow({ category, match, date, time, court }: {
  category: string;
  match: { home: WizardTeam; away: WizardTeam };
  date: string;
  time: string;
  court: string;
}) {
  return (
    <div className={styles.match}>
      <span className={styles.slot}>{category} · {date} · {time} · {court}</span>
      <strong>{match.home.name}</strong>
      <span className={styles.separator}>vs.</span>
      <strong>{match.away.name}</strong>
    </div>
  );
}
