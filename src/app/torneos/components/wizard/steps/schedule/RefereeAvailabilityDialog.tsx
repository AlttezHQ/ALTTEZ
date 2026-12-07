"use client";

import { useState } from "react";
import { Button, Dialog, DialogFooter, Field, Input, NativeSelect } from "../../../../ui";
import type { WizardReferee } from "../../state/types";
import styles from "./RefereeAvailabilityDialog.module.css";

type Slot = { dia: string; inicio: string; fin: string };
const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

function readSlots(value: unknown): Slot[] {
  if (!Array.isArray(value)) return [{ dia: "Sábado", inicio: "08:00", fin: "12:00" }];
  return value.flatMap(item => {
    if (!item || typeof item !== "object") return [];
    const slot = item as Record<string, unknown>;
    if (typeof slot.dia !== "string" || typeof slot.inicio !== "string" || typeof slot.fin !== "string") return [];
    return [{ dia: slot.dia, inicio: slot.inicio, fin: slot.fin }];
  });
}

export default function RefereeAvailabilityDialog({ referee, onClose, onSave }: {
  referee: WizardReferee;
  onClose: () => void;
  onSave: (referee: WizardReferee) => void;
}) {
  const [availability, setAvailability] = useState(referee.disponibilidad === "franjas" ? "franjas" : "completa");
  const [slots, setSlots] = useState(() => readSlots(referee.franjas));
  const editSlot = (index: number, patch: Partial<Slot>) => setSlots(current => current.map((slot, position) => position === index ? { ...slot, ...patch } : slot));
  const save = () => onSave({ ...referee, disponibilidad: availability, franjas: slots });

  return <Dialog open onOpenChange={open => { if (!open) onClose(); }} title={`Disponibilidad de ${referee.name}`} description="Indica en qué horarios puede dirigir partidos.">
    <div className={styles.content}>
      <Field label="Disponibilidad">
        <NativeSelect value={availability} onChange={event => setAvailability(event.target.value)}>
          <option value="completa">Cualquier horario</option><option value="franjas">Solo en horarios específicos</option>
        </NativeSelect>
      </Field>
      {availability === "franjas" && <div className={styles.slots}>
        {slots.map((slot, index) => <fieldset key={`${slot.dia}-${index}`} className={styles.slot}>
          <legend>Horario {index + 1}</legend>
          <Field label="Día"><NativeSelect value={slot.dia} onChange={event => editSlot(index, { dia: event.target.value })}>{DAYS.map(day => <option key={day}>{day}</option>)}</NativeSelect></Field>
          <Field label="Desde"><Input type="time" value={slot.inicio} onChange={event => editSlot(index, { inicio: event.target.value })} /></Field>
          <Field label="Hasta"><Input type="time" value={slot.fin} onChange={event => editSlot(index, { fin: event.target.value })} /></Field>
          <Button type="button" variant="ghost" aria-label={`Quitar horario ${index + 1}`} onClick={() => setSlots(current => current.filter((_, position) => position !== index))}>Quitar</Button>
        </fieldset>)}
        <Button type="button" variant="secondary" onClick={() => setSlots(current => [...current, { dia: "Sábado", inicio: "08:00", fin: "12:00" }])}>Agregar horario</Button>
      </div>}
    </div>
    <DialogFooter><Button variant="secondary" onClick={onClose}>Cerrar</Button><Button onClick={save}>Guardar disponibilidad</Button></DialogFooter>
  </Dialog>;
}
