"use client";

import type { RefObject } from "react";
import { Calendar, FileText, Globe, Info, Lightbulb, MapPin, Plus, Trophy, Users, X, Zap } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./TournamentBasicsStep.module.css";

type Category = { id: string | number; nombre: string; teams?: number };
type ScheduleDay = { dia: string; activo: boolean; inicio: string; fin: string };
type StepData = {
  nombre: string;
  deporte: string;
  temporada: string;
  fechaInicio: string;
  fechaFin: string;
  organizador: string;
  sedePrincipal: string;
  sedeUbicacion: string;
  descripcion: string;
  categorias: Category[];
  multiplesCategorias: boolean;
  autoBorrador: boolean;
  numCanchas: number | "";
  duracionPartido: number | "";
  margenEntrePartidos: number | "";
  horarios: ScheduleDay[];
};

type Errors = Partial<Record<"nombre" | "temporada" | "fechaInicio" | "fechaFin" | "organizador" | "sedePrincipal", boolean>>;

type Props = {
  value: StepData;
  errors: Errors;
  currentYear: number;
  sports: string[];
  startDateRef: RefObject<HTMLInputElement | null>;
  endDateRef: RefObject<HTMLInputElement | null>;
  onFieldChange: (key: string, value: unknown) => void;
  onRequestVenueLocation: () => void;
  onRequestAddCategories: () => void;
  onRemoveCategory: (categoryId: Category["id"]) => void;
  onSingleCategoryNameChange: (value: string) => void;
  onMultipleCategoriesChange: (active: boolean) => void;
  onAutoDraftChange: (active: boolean) => void;
  onToggleScheduleDay: (index: number) => void;
  onScheduleTimeChange: (day: string, field: "inicio" | "fin", value: string) => void;
  onApplyFirstScheduleToAll: () => void;
};

function Field({ id, label, required = false, error = false, children }: { id: string; label: string; required?: boolean; error?: boolean; children: React.ReactNode }) {
  const errorId = `${id}-error`;
  return (
    <div className={styles.field}>
      <label className={error ? styles.labelError : styles.label} htmlFor={id}>
        {label} {required ? <span aria-hidden="true">*</span> : null}
      </label>
      {children}
      {error ? <span className={styles.error} id={errorId}>Campo requerido</span> : null}
    </div>
  );
}

function DateField({ id, label, value, error, inputRef, onChange }: { id: string; label: string; value: string; error?: boolean; inputRef: RefObject<HTMLInputElement | null>; onChange: (value: string) => void }) {
  const errorId = `${id}-error`;
  return (
    <Field id={id} label={label} required error={error}>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type="date"
        className={`${styles.control} ${styles.dateInput} ${error ? styles.controlError : ""}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error || undefined}
      />
    </Field>
  );
}

function Toggle({ id, active, label, description, onChange }: { id: string; active: boolean; label: string; description: string; onChange: (active: boolean) => void }) {
  return (
    <div className={styles.toggleBlock}>
      <button id={id} type="button" role="switch" aria-checked={active} aria-describedby={`${id}-description`} className={styles.toggleButton} onClick={() => onChange(!active)}>
        <span className={`${styles.toggleTrack} ${active ? styles.toggleTrackActive : ""}`} aria-hidden="true">
          <motion.span animate={{ x: active ? 18 : 2 }} transition={{ duration: 0.18 }} className={styles.toggleThumb} />
        </span>
        <span>{label}</span>
      </button>
      <p id={`${id}-description`} className={styles.toggleDescription}>{description}</p>
    </div>
  );
}

export default function TournamentBasicsStep({
  value,
  errors,
  currentYear,
  sports,
  startDateRef,
  endDateRef,
  onFieldChange,
  onRequestVenueLocation,
  onRequestAddCategories,
  onRemoveCategory,
  onSingleCategoryNameChange,
  onMultipleCategoriesChange,
  onAutoDraftChange,
  onToggleScheduleDay,
  onScheduleTimeChange,
  onApplyFirstScheduleToAll,
}: Props) {
  const activeSchedules = value.horarios.filter((schedule) => schedule.activo);

  return (
    <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className={styles.layout}>
      <div className={styles.mainPanel}>
        <section className={styles.section} aria-labelledby="tournament-identity-heading">
          <div className={styles.sectionHeading}>
            <span className={styles.sectionIcon}><FileText size={17} aria-hidden="true" /></span>
            <h2 id="tournament-identity-heading">1. Información básica del torneo</h2>
          </div>

          <div className={styles.gridThree}>
            <Field id="tournament-name" label="Nombre del torneo" required error={errors.nombre}>
              <input id="tournament-name" name="nombre" className={`${styles.control} ${errors.nombre ? styles.controlError : ""}`} value={value.nombre} onChange={(event) => onFieldChange("nombre", event.target.value)} placeholder="Copa Primavera 2026" aria-invalid={errors.nombre || undefined} aria-describedby={errors.nombre ? "tournament-name-error" : undefined} />
            </Field>
            <Field id="tournament-sport" label="Deporte" required>
              <select id="tournament-sport" name="deporte" className={styles.control} value={value.deporte} onChange={(event) => onFieldChange("deporte", event.target.value)}>
                {sports.map((sport) => <option key={sport} value={sport}>{sport}</option>)}
              </select>
            </Field>
            <Field id="tournament-season" label="Temporada" required error={errors.temporada}>
              <input id="tournament-season" name="temporada" className={`${styles.control} ${errors.temporada ? styles.controlError : ""}`} value={value.temporada} onChange={(event) => onFieldChange("temporada", event.target.value)} placeholder={`Primavera ${currentYear}`} aria-invalid={errors.temporada || undefined} aria-describedby={errors.temporada ? "tournament-season-error" : undefined} />
            </Field>
          </div>

          <div className={styles.gridThree}>
            <DateField id="tournament-start-date" label="Fecha de inicio" value={value.fechaInicio} error={errors.fechaInicio} inputRef={startDateRef} onChange={(next) => onFieldChange("fechaInicio", next)} />
            <DateField id="tournament-end-date" label="Fecha de finalización" value={value.fechaFin} error={errors.fechaFin} inputRef={endDateRef} onChange={(next) => onFieldChange("fechaFin", next)} />
            <Field id="tournament-organizer" label="Organizador" required error={errors.organizador}>
              <input id="tournament-organizer" name="organizador" autoComplete="organization" className={`${styles.control} ${errors.organizador ? styles.controlError : ""}`} value={value.organizador} onChange={(event) => onFieldChange("organizador", event.target.value)} placeholder="ALTTEZ Torneos" aria-invalid={errors.organizador || undefined} aria-describedby={errors.organizador ? "tournament-organizer-error" : undefined} />
            </Field>
          </div>

          <div className={styles.gridVenue}>
            <Field id="tournament-venue" label="Sede principal" required error={errors.sedePrincipal}>
              <div className={styles.controlWithAction}>
                <input id="tournament-venue" name="sedePrincipal" autoComplete="organization" className={`${styles.control} ${errors.sedePrincipal ? styles.controlError : ""}`} value={value.sedePrincipal} onChange={(event) => onFieldChange("sedePrincipal", event.target.value)} placeholder="Ej: Complejo Deportivo Central" aria-invalid={errors.sedePrincipal || undefined} aria-describedby={errors.sedePrincipal ? "tournament-venue-error" : undefined} />
                <button type="button" className={`${styles.inlineAction} ${value.sedeUbicacion ? styles.inlineActionActive : ""}`} onClick={onRequestVenueLocation} aria-label={value.sedeUbicacion ? "Editar ubicación de la sede" : "Agregar ubicación de la sede"}>
                  <MapPin size={16} aria-hidden="true" />
                </button>
              </div>
            </Field>
            <Field id="tournament-description" label="Descripción">
              <div className={styles.descriptionWrap}>
                <textarea id="tournament-description" name="descripcion" className={`${styles.control} ${styles.description}`} value={value.descripcion} onChange={(event) => onFieldChange("descripcion", event.target.value.slice(0, 200))} placeholder="Descripción del torneo..." maxLength={200} aria-describedby="tournament-description-count" />
                <span id="tournament-description-count" className={styles.counter}>{value.descripcion.length}/200</span>
              </div>
            </Field>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="tournament-categories-heading">
          <div className={styles.sectionHeading}>
            <Users size={18} aria-hidden="true" />
            <h2 id="tournament-categories-heading">2. {value.multiplesCategorias ? "Categorías del torneo" : "Categoría del torneo"}</h2>
          </div>

          {value.multiplesCategorias ? (
            <div className={styles.categoryList} aria-label="Categorías agregadas">
              {value.categorias.map((category) => (
                <div key={category.id} className={styles.categoryChip}>
                  <span><strong>{category.nombre}</strong>{category.teams ? <small>{category.teams} equipos</small> : null}</span>
                  <button type="button" onClick={() => onRemoveCategory(category.id)} aria-label={`Eliminar categoría ${category.nombre}`}><X size={15} aria-hidden="true" /></button>
                </div>
              ))}
              <button type="button" onClick={onRequestAddCategories} className={styles.addCategory}><Plus size={16} aria-hidden="true" />Agregar categoría</button>
            </div>
          ) : (
            <Field id="single-category-name" label="Nombre de la categoría única" required>
              <input id="single-category-name" name="categoria" className={styles.control} value={value.categorias[0]?.nombre || ""} onChange={(event) => onSingleCategoryNameChange(event.target.value)} placeholder="Ej: Categoría única, Libre, etc." />
            </Field>
          )}

          {value.multiplesCategorias && value.categorias.length > 0 ? (
            <div className={styles.infoNotice}><Info size={17} aria-hidden="true" /><p>Este torneo incluirá <strong>múltiples categorías</strong>. Podrás gestionar equipos y jugadores por categoría en el siguiente paso.</p></div>
          ) : null}

          <div className={styles.toggles}>
            <Toggle id="multiple-categories" active={value.multiplesCategorias} onChange={onMultipleCategoriesChange} label="Múltiples categorías" description="Activa esta opción si el torneo tendrá varias divisiones o grupos de edad." />
            <Toggle id="automatic-draft" active={value.autoBorrador} onChange={onAutoDraftChange} label="Borrador automático" description="El sistema guardará tus avances automáticamente en este navegador." />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="tournament-schedule-heading">
          <div className={styles.scheduleHeading}>
            <div className={styles.sectionHeading}><Calendar size={18} aria-hidden="true" /><h2 id="tournament-schedule-heading">3. Días y horarios de juego</h2></div>
            <div className={styles.capacityControls}>
              {[
                ["CANCHAS", "numCanchas", value.numCanchas, 1, 1],
                ["DURACIÓN (MIN)", "duracionPartido", value.duracionPartido, 15, 15],
                ["MARGEN (MIN)", "margenEntrePartidos", value.margenEntrePartidos, 0, 5],
              ].map(([label, key, fieldValue, min, step]) => (
                <label key={String(key)} className={styles.capacityControl}>
                  <span>{label}</span>
                  <input type="number" min={Number(min)} step={Number(step)} value={fieldValue} onChange={(event) => onFieldChange(String(key), event.target.value === "" ? "" : Number.parseInt(event.target.value, 10))} />
                </label>
              ))}
            </div>
          </div>

          <div className={styles.weekdays} aria-label="Días disponibles">
            {value.horarios.map((schedule, index) => (
              <button type="button" key={schedule.dia} className={`${styles.weekday} ${schedule.activo ? styles.weekdayActive : ""}`} aria-pressed={schedule.activo} onClick={() => onToggleScheduleDay(index)}>
                <span className={styles.shortDay} aria-hidden="true">{schedule.dia.slice(0, 3)}</span><span className={styles.srOnly}>{schedule.dia}</span>
              </button>
            ))}
          </div>

          {activeSchedules.length > 0 ? (
            <>
              <div className={styles.applyRow}><button type="button" className={styles.secondaryAction} onClick={onApplyFirstScheduleToAll}><Zap size={16} aria-hidden="true" />Aplicar mismo horario a todos</button></div>
              <div className={styles.scheduleList}>
                {activeSchedules.map((schedule) => (
                  <fieldset key={schedule.dia} className={styles.scheduleRow}>
                    <legend>{schedule.dia}</legend>
                    <label><span>Inicio</span><input type="time" value={schedule.inicio} onChange={(event) => onScheduleTimeChange(schedule.dia, "inicio", event.target.value)} /></label>
                    <span aria-hidden="true">—</span>
                    <label><span>Fin</span><input type="time" value={schedule.fin} onChange={(event) => onScheduleTimeChange(schedule.dia, "fin", event.target.value)} /></label>
                  </fieldset>
                ))}
              </div>
            </>
          ) : <p className={styles.emptySchedule}>Selecciona al menos un día de la semana para configurar los horarios de juego.</p>}
        </section>
      </div>

      <aside className={styles.guidance} aria-labelledby="step-guidance-heading">
        <div className={styles.guidanceHeading}><Lightbulb size={17} aria-hidden="true" /><h2 id="step-guidance-heading">Qué configurarás en este paso</h2></div>
        <ul>
          <li><Calendar aria-hidden="true" /><span><strong>Nombre y temporada</strong><small>Define la identidad oficial y la temporada.</small></span></li>
          <li><Calendar aria-hidden="true" /><span><strong>Fechas base</strong><small>Establece inicio y finalización.</small></span></li>
          <li><Trophy aria-hidden="true" /><span><strong>Formato de competencia</strong><small>Se configurará según las categorías.</small></span></li>
          <li><Users aria-hidden="true" /><span><strong>Categorías iniciales</strong><small>Agrega las divisiones del torneo.</small></span></li>
          <li><Globe aria-hidden="true" /><span><strong>Organizador y sede</strong><small>Identifica al responsable y la ubicación.</small></span></li>
        </ul>
      </aside>
    </motion.div>
  );
}
