"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";
import { uploadImage } from "../../utils/storageHelper";
import { Button, Dialog, DialogFooter, Field, Input } from "../../ui";
import type { TournamentTeamEntity } from "../../domain/teams/teamTypes";
import styles from "./EquipoDialog.module.css";

type TeamDraft = { nombre: string; grupo: string; delegado: string; entrenador: string; logo: string };
type TeamSaveData = TeamDraft & Partial<TournamentTeamEntity>;
type EquipoDialogProps = { open: boolean; initialTeam: TournamentTeamEntity | null; onClose: () => void; onSave: (team: TeamSaveData, saveAnother: boolean) => Promise<void> };
const emptyDraft: TeamDraft = { nombre: "", grupo: "", delegado: "", entrenador: "", logo: "" };

export default function EquipoDialog({ open, initialTeam, onClose, onSave }: EquipoDialogProps) {
  const [draft, setDraft] = useState<TeamDraft>(() => initialTeam ? {
    nombre: initialTeam.nombre,
    grupo: initialTeam.grupo ?? "",
    delegado: initialTeam.delegado ?? "",
    entrenador: initialTeam.entrenador ?? "",
    logo: initialTeam.logo ?? "",
  } : { ...emptyDraft });
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const isEditing = Boolean(initialTeam);

  const save = async (saveAnother = false) => {
    if (!draft.nombre.trim()) {
      setNameError("Escribe el nombre del equipo.");
      nameRef.current?.focus();
      return;
    }
    setSaving(true);
    try {
      await onSave({ ...initialTeam, ...draft }, saveAnother);
      if (saveAnother) {
        setDraft({ ...emptyDraft });
        setNameError("");
        nameRef.current?.focus();
      } else onClose();
    } finally {
      setSaving(false);
    }
  };

  const uploadLogo = async (file?: File) => {
    if (!file) return;
    setSaving(true);
    try {
      const logo = await uploadImage(file);
      if (logo) setDraft((current) => ({ ...current, logo }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()} title={isEditing ? "Editar equipo" : "Nuevo equipo"} description={isEditing ? "Actualiza los datos del equipo." : "Registra un equipo en este torneo."}>
      <div className={styles.logoRow}>
        <div className={styles.logoPreview}>
          {draft.logo ? <Image src={draft.logo} alt="Logo del equipo" width={64} height={64} unoptimized /> : <span aria-hidden="true">{draft.nombre.trim().charAt(0) || "+"}</span>}
        </div>
        <div className={styles.logoCopy}>
          <span className={styles.logoKicker}>LOGO DEL CLUB</span>
          <Field label="Subir imagen"><Input type="file" accept="image/*" disabled={saving} onChange={(event) => void uploadLogo(event.target.files?.[0])} /></Field>
        </div>
      </div>
      <Field label="NOMBRE DEL EQUIPO" required error={nameError || undefined}>
        <Input ref={nameRef} autoFocus value={draft.nombre} placeholder="Ej: Deportivo Alttez" onChange={(event) => { setDraft((current) => ({ ...current, nombre: event.target.value })); if (event.target.value.trim()) setNameError(""); }} onKeyDown={(event) => event.key === "Enter" && void save()} />
      </Field>
      <div className={styles.fieldPair}>
        <Field label="CATEGORIA"><Input value={draft.grupo} placeholder="Ej: Sub 15" onChange={(event) => setDraft((current) => ({ ...current, grupo: event.target.value }))} onKeyDown={(event) => event.key === "Enter" && void save()} /></Field>
        <Field label="DELEGADO / CONTACTO"><Input value={draft.delegado} placeholder="Nombre" onChange={(event) => setDraft((current) => ({ ...current, delegado: event.target.value }))} onKeyDown={(event) => event.key === "Enter" && void save()} /></Field>
      </div>
      <DialogFooter className={styles.footer}>
        {!isEditing && <Button variant="secondary" title="Guardar y registrar otro" aria-label="Guardar y registrar otro" leadingIcon={<Plus />} disabled={saving} onClick={() => void save(true)} />}
        <Button disabled={saving} loading={saving} onClick={() => void save()}>Guardar equipo</Button>
        <Button variant="ghost" disabled={saving} onClick={onClose}>Cancelar</Button>
      </DialogFooter>
    </Dialog>
  );
}
