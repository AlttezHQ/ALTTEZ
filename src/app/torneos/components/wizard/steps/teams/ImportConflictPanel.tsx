"use client";

import { Button, Notice } from "../../../../ui";
import type { ConflictAction, ImportPlan } from "../../teamImport";
import { pluralize } from "../../../../utils/textFormat";
import styles from "./TeamsStep.module.css";

export default function ImportConflictPanel({ plan, onResolve, onCancel }: {
  plan: ImportPlan;
  onResolve: (action: ConflictAction) => void;
  onCancel: () => void;
}) {
  return <section className={styles.importPanel} aria-label="Revisar importación">
    <h3>Revisa la lista antes de agregarla</h3>
    {plan.orphans.length > 0 && <Notice tone="info" title="Categorías nuevas">
      Al importar se crearán: {plan.orphans.join(", ")}.
    </Notice>}
    {plan.conflicts.length > 0 && <div>
      <p>{pluralize(plan.conflicts.length, "equipo ya existe", "equipos ya existen")}.</p>
      <ul>{plan.conflicts.map((conflict, index) => <li key={`${conflict.category}-${conflict.teamName}-${index}`}><strong>{conflict.teamName}</strong> en {conflict.category}</li>)}</ul>
    </div>}
    <div className={styles.importActions}>
      <Button type="button" onClick={() => onResolve("replace")}>{plan.conflicts.length > 0 ? "Reemplazar y agregar" : "Crear categorías y agregar"}</Button>
      {plan.conflicts.length > 0 && <Button type="button" variant="secondary" onClick={() => onResolve("skip")}>Omitir duplicados</Button>}
      <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
    </div>
  </section>;
}
