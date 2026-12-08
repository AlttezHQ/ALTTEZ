"use client";
import { Check, CircleAlert } from "lucide-react";

import { Button, Field, Input } from "../../../ui";
import { useWizard } from "../WizardProvider";
import { WIZARD_STEPS } from "../state/steps";
import ScheduleFeasibility from "./schedule/ScheduleFeasibility";
import RefereesCard from "./schedule/RefereesCard";
import { applyFirstScheduleToAll, toggleScheduleDay } from "./schedule/scheduleHelpers";
import styles from "./schedule/ScheduleStep.module.css";

export default function ScheduleStep() {
  const { state, update } = useWizard();
  const { data } = state;
  const hasActiveDay = data.horarios.some(day => day.activo);
  const issues = WIZARD_STEPS.find(step => step.id === "schedule")?.validate(state) ?? [];
  const issueFor = (field: string) => issues.find(issue => issue.field === field)?.message;
  const dayIssue = issues.find(issue => issue.field === "horarios");
  const changeDay = (dia: string) => update("horarios", toggleScheduleDay(data.horarios, dia));
  const changeTime = (dia: string, field: "inicio" | "fin", value: string) => {
    update("horarios", data.horarios.map(day => day.dia === dia ? { ...day, [field]: value } : day));
  };

  return (
    <section className={styles.root}>
      <section className={styles.section} aria-labelledby="days-title">
        <h3 id="days-title">Días de juego</h3>
        <p className={styles.hint}>Puedes elegir varios días.</p>
        <div className={styles.days} role="group" aria-label="Días disponibles">
          {data.horarios.map(day => (
            <button key={day.dia} type="button" className={styles.day} aria-pressed={day.activo} onClick={() => changeDay(day.dia)}>
              <span aria-hidden="true">{day.activo && <Check size={14} />}{day.dia.slice(0, 3)}</span><span className={styles.srOnly}>{day.dia}{day.activo ? ", seleccionado" : ", no seleccionado"}</span>
            </button>
          ))}
        </div>
        {!hasActiveDay && dayIssue && <p className={styles.error} role="alert"><CircleAlert aria-hidden="true" />{dayIssue.message}</p>}
        {hasActiveDay && <>
          <Button variant="secondary" className={styles.sameSchedule} onClick={() => update("horarios", applyFirstScheduleToAll(data.horarios))}>Usar el mismo horario en todos los días</Button>
          <div className={styles.scheduleRows}>
            {data.horarios.filter(day => day.activo).map(day => (
              <fieldset className={styles.scheduleRow} key={day.dia}>
                <legend>{day.dia}</legend>
                <Field label={`Inicio, ${day.dia}`}><Input type="time" value={day.inicio} onChange={event => changeTime(day.dia, "inicio", event.target.value)} /></Field>
                <span className={styles.range} aria-hidden="true">a</span>
                <Field label={`Fin, ${day.dia}`} error={issueFor(`horarios.${day.dia}`)}><Input type="time" value={day.fin} onChange={event => changeTime(day.dia, "fin", event.target.value)} /></Field>
              </fieldset>
            ))}
          </div>
        </>}
      </section>
      <section className={styles.section} aria-labelledby="duration-title">
        <h3 id="duration-title">Duración del partido</h3>
        <div className={styles.durationChoices} role="group" aria-label="Duraciones sugeridas">
          {[40, 60, 90].map(minutes => <Button key={minutes} variant={data.duracionPartido === minutes ? "primary" : "secondary"} aria-pressed={data.duracionPartido === minutes} onClick={() => update("duracionPartido", minutes)}>{minutes} min</Button>)}
          <Field label="Otra duración, en minutos" error={issueFor("duracionPartido")}><Input type="number" min={1} step={1} value={data.duracionPartido} onChange={event => update("duracionPartido", event.target.value === "" ? 1 : Number(event.target.value))} /></Field>
        </div>
      </section>
      <section className={styles.planning} aria-label="Datos de planificación">
        <h3>Planificación</h3>
        <p>Estos datos son una referencia. No cambian el calendario generado.</p>
        <div className={styles.planningFields}>
          <Field label="Canchas disponibles"><Input type="number" min={1} step={1} value={data.numCanchas} onChange={event => update("numCanchas", Math.max(1, Number(event.target.value) || 1))} /></Field>
          <Field label="Margen entre partidos, en minutos"><Input type="number" min={0} step={5} value={data.margenEntrePartidos} onChange={event => update("margenEntrePartidos", Math.max(0, Number(event.target.value) || 0))} /></Field>
        </div>
      </section>
      <ScheduleFeasibility />
      <RefereesCard />
    </section>
  );
}
