 "use client";

import { useState } from "react";
import { suggestSeason } from "../state/derived";
import { SPORTS } from "../state/constants";
import { Field, Input, NativeSelect, Textarea } from "../../../ui";
import type { WizardData, RequiredField } from "../state/types";
import { formatDateOnly, parseDateOnly } from "../../../utils/dateOnly";
import { useWizard } from "../WizardProvider";
import styles from "./basics/BasicsStep.module.css";


export default function BasicsStep() {
  const { state, update, profileDefaults } = useWizard();
  const { data } = state;
  const [touched, setTouched] = useState<Partial<Record<RequiredField, boolean>>>({});
  const [showOptional, setShowOptional] = useState(false);

  const fieldError = (field: RequiredField): string | undefined => {
    if (field === "fechaFin" && data.fechaInicio && data.fechaFin &&
      parseDateOnly(data.fechaFin).getTime() < parseDateOnly(data.fechaInicio).getTime()) {
      return "La fecha de fin debe ser posterior a la fecha de inicio.";
    }
    if (!touched[field] && !state.step1Errors[field]) return undefined;
    if (data[field].trim()) return undefined;
    switch (field) {
      case "nombre": return "Escribe el nombre del torneo";
      case "fechaInicio": return "Elige la fecha de inicio";
      case "fechaFin": return "Elige la fecha de fin";
    }
  };
  const dateValue = (value: string) => value ? formatDateOnly(parseDateOnly(value)) : "";
  const updateDate = (field: "fechaInicio" | "fechaFin", value: string) =>
    update(field, value ? formatDateOnly(parseDateOnly(value)) : "");
  const change = <K extends keyof WizardData>(field: K, value: WizardData[K]) => update(field, value);
  const onBlur = (field: RequiredField) => setTouched(previous => ({ ...previous, [field]: true }));
  const seasonSuggestion = suggestSeason(data.fechaInicio, data.fechaFin);
  const organizerFromProfile = Boolean(profileDefaults.organizador && data.organizador === profileDefaults.organizador);
  const venueFromProfile = Boolean(profileDefaults.sedePrincipal && data.sedePrincipal === profileDefaults.sedePrincipal);

  return (
    <div className={styles.content}>


      <section className={styles.section} aria-labelledby="basics-tournament">
        <h3 id="basics-tournament">Torneo</h3>
        <div className={styles.fields}>
          <Field label="Nombre del torneo" required error={fieldError("nombre")}>
            <Input value={data.nombre} onChange={event => change("nombre", event.target.value)} onBlur={() => onBlur("nombre")} />
          </Field>
          <Field label="Deporte">
            <NativeSelect value={data.deporte} onChange={event => change("deporte", event.target.value)}>
              {SPORTS.map(sport => <option key={sport} value={sport}>{sport}</option>)}
            </NativeSelect>
          </Field>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="basics-dates">
        <h3 id="basics-dates">Fechas</h3>
        <div className={styles.fields}>
          <Field label="Fecha de inicio" required error={fieldError("fechaInicio")}>
            <Input type="date" value={dateValue(data.fechaInicio)} onChange={event => updateDate("fechaInicio", event.target.value)} onBlur={() => onBlur("fechaInicio")} />
          </Field>
          <Field label="Fecha de fin" required error={fieldError("fechaFin")}>
            <Input type="date" value={dateValue(data.fechaFin)} onChange={event => updateDate("fechaFin", event.target.value)} onBlur={() => onBlur("fechaFin")} />
          </Field>
          <Field label="Temporada" hint={seasonSuggestion ? `Sugerida desde las fechas: ${seasonSuggestion}` : "Sugerida desde las fechas"}>
            <Input value={data.temporada} onChange={event => change("temporada", event.target.value)} />
          </Field>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="basics-organization">
        <h3 id="basics-organization">Organización</h3>
        <div className={styles.fields}>
          <Field label="Organizador" hint={organizerFromProfile ? "Desde tu perfil" : undefined}>
            <Input value={data.organizador} onChange={event => change("organizador", event.target.value)} />
          </Field>
          <Field label="Sede principal" hint={venueFromProfile ? "Desde tu perfil" : undefined}>
            <Input value={data.sedePrincipal} onChange={event => change("sedePrincipal", event.target.value)} />
          </Field>
        </div>
      </section>

      <details className={styles.optional} open={showOptional} onToggle={event => setShowOptional(event.currentTarget.open)}>
        <summary>Agregar descripción y ubicación de la sede</summary>
        <div className={styles.fields}>
          <Field label="Descripción">
            <Textarea value={data.descripcion} maxLength={300} showCount onChange={event => change("descripcion", event.target.value)} />
          </Field>
          <Field label="Ubicación de la sede">
            <Input value={data.sedeUbicacion} onChange={event => change("sedeUbicacion", event.target.value)} />
          </Field>
        </div>
      </details>
    </div>
  );
}
