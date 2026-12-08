"use client";

import { useState } from "react";
import { pluralize } from "../../../../utils/textFormat";
import { Button, Field, Input } from "../../../../ui";
import type { WizardReferee } from "../../state/types";
import { useWizard } from "../../WizardProvider";
import { addReferee, removeReferee } from "./scheduleHelpers";
import RefereeAvailabilityDialog from "./RefereeAvailabilityDialog";
import styles from "./RefereesCard.module.css";

export default function RefereesCard() {
  const { state, update } = useWizard();
  const referees = state.data.arbitros;
  const [name, setName] = useState("");
  const [profile, setProfile] = useState<WizardReferee | null>(null);
  const add = () => {
    const next = addReferee(referees, name);
    if (next !== referees) update("arbitros", next);
    setName("");
  };

  return <details className={styles.card}>
    <summary><span>Árbitros (opcional)</span><span className={styles.count}>{referees.length ? pluralize(referees.length, "árbitro agregado", "árbitros agregados") : "Opcional, puedes omitirlo por ahora"}</span></summary>
    <div className={styles.content}>
      <p>Agrega árbitros y registra cuándo pueden participar. Puedes hacerlo más tarde.</p>
      {!referees.length && <Button variant="ghost" className={styles.skip} onClick={event => { const details = event.currentTarget.closest("details"); if (details) details.open = false; }}>Omitir por ahora</Button>}
      <form className={styles.addRow} onSubmit={event => { event.preventDefault(); add(); }}>
        <Field label="Nombre del árbitro"><Input value={name} onChange={event => setName(event.target.value)} placeholder="Por ejemplo, Mariana López" /></Field>
        <Button type="submit" disabled={!name.trim()}>Agregar</Button>
      </form>
      {referees.length > 0 ? <ul className={styles.list}>
        {referees.map(referee => <li key={String(referee.id)}>
          <span>{referee.name}</span>
          <div><Button variant="secondary" onClick={() => setProfile(referee)}>Disponibilidad</Button><Button variant="ghost" aria-label={`Quitar a ${referee.name}`} onClick={() => update("arbitros", removeReferee(referees, referee.id))}>Quitar</Button></div>
        </li>)}
      </ul> : <p className={styles.empty}>Sin árbitros por ahora. Puedes omitir esta parte.</p>}
    </div>
    {profile && <RefereeAvailabilityDialog referee={profile} onClose={() => setProfile(null)} onSave={updated => {
      update("arbitros", referees.map(referee => referee.id === updated.id ? updated : referee));
      setProfile(updated);
    }} />}
  </details>;
}
