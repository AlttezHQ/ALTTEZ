"use client";

import { useState } from "react";
import { Button, Dialog, DialogFooter, Field, Input } from "../../../ui";
import type { InputPrompt } from "../WizardProvider";
import styles from "./TextInputModal.module.css";

interface TextInputModalProps {
  title: InputPrompt["title"];
  fields: InputPrompt["fields"];
  onCancel: () => void;
  onSubmit: (values: Record<string, string>) => void;
}

export default function TextInputModal({ title, fields, onCancel, onSubmit }: TextInputModalProps) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map(field => [field.id, field.value ?? ""])));
  const requiredOk = fields.every(field => !field.required || String(values[field.id] ?? "").trim());

  return (
    <Dialog
      open
      onOpenChange={open => { if (!open) onCancel(); }}
      title={title}
      description="Completa los datos y guarda los cambios."
      closeLabel="Cerrar"
    >
      <form onSubmit={event => {
        event.preventDefault();
        if (requiredOk) onSubmit(values);
      }}>
        <div className={styles.fields}>
          {fields.map(field => (
            <Field key={field.id} label={field.label} id={field.id} required={field.required}>
              <Input
                autoFocus={field.autoFocus}
                value={values[field.id] ?? ""}
                onChange={event => setValues(previous => ({ ...previous, [field.id]: event.target.value }))}
                placeholder={field.placeholder}
              />
            </Field>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
          <Button type="submit" disabled={!requiredOk}>Guardar</Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
