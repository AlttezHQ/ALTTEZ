"use client";

import { useMemo, useState } from "react";
import { Button, Field, Textarea } from "../../../../ui";
import { Upload } from "lucide-react";
import type { WizardTeam } from "../../state/types";
import { normalizeName } from "../../teamImport";
import { parsePastedTeams } from "../../pasteParser";
import type { PastedTeam } from "../../pasteParser";
import { pluralize } from "../../../../utils/textFormat";
import styles from "./TeamsStep.module.css";

interface PasteTeamsPanelProps {
  currentTeams: WizardTeam[];
  onAddTeams: (teams: PastedTeam[]) => void;
  onImportExcel: () => void;
  onDownloadTemplate: () => void;
  onAddOne: () => void;
}

export default function PasteTeamsPanel({ currentTeams, onAddTeams, onImportExcel, onDownloadTemplate, onAddOne }: PasteTeamsPanelProps) {
  const [text, setText] = useState("");
  const [addedMessage, setAddedMessage] = useState("");
  const parsed = useMemo(() => parsePastedTeams(text), [text]);
  const presentNames = useMemo(() => new Set(currentTeams.map(team => normalizeName(team.name))), [currentTeams]);
  const readyTeams = parsed.teams.filter(team => !presentNames.has(normalizeName(team.name)));
  const atLimit = currentTeams.length >= 80;
  const toAdd = readyTeams.slice(0, Math.max(0, 80 - currentTeams.length));
  const notAdded = parsed.teams.length - toAdd.length;

  const addTeams = () => {
    if (!toAdd.length) return;
    onAddTeams(toAdd);
    setText("");
    setAddedMessage(`${pluralize(toAdd.length, "equipo agregado", "equipos agregados")}.`);
  };

  return (
    <section className={styles.pastePanel} aria-label="Agregar equipos">
      <Field label="Lista de equipos" hint="Un equipo por línea. Puedes pegar nombre y delegado juntos." >
        <Textarea rows={3} value={text} onChange={event => { setText(event.target.value); setAddedMessage(""); }} placeholder={"Tigres FC, Ana Pérez\nLeones; Carlos Gil\nÁguilas"} />
      </Field>
      <div className={styles.preview} aria-live="polite">
        <strong>{pluralize(readyTeams.length, "equipo listo", "equipos listos")}</strong>
        {parsed.ignored > 0 && <span>{pluralize(parsed.ignored, "línea vacía o repetida no se agregará", "líneas vacías o repetidas no se agregarán")}.</span>}
        {notAdded > 0 && <span>{pluralize(notAdded, "equipo no se agregará por duplicado o por el límite de 80", "equipos no se agregarán por duplicado o por el límite de 80")}.</span>}
        {readyTeams.length > 0 && <ul>{readyTeams.slice(0, 5).map((team, index) => <li key={`${normalizeName(team.name)}-${index}`}>
          <span>{team.name}</span>{team.delegate && <span>{team.delegate}</span>}
        </li>)}</ul>}
        {addedMessage && <span role="status">{addedMessage}</span>}
      </div>
      <div className={styles.primaryActions}>
        <Button type="button" onClick={addTeams} disabled={toAdd.length === 0 || atLimit}>Agregar {pluralize(toAdd.length, "equipo", "equipos")}</Button>
        <span>{atLimit ? "Esta categoría ya llegó al máximo de 80 equipos." : ""}</span>
      </div>
      <div className={styles.secondaryActions}>
        <Button type="button" variant="secondary" onClick={onImportExcel}><Upload aria-hidden="true" /> Importar un archivo de Excel</Button>
        <Button type="button" variant="ghost" onClick={onDownloadTemplate}>Descargar plantilla</Button>
        <Button type="button" variant="ghost" onClick={onAddOne}>Agregar uno por uno</Button>
      </div>
    </section>
  );
}
