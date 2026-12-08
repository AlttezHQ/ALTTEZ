import { ExternalLink, Upload } from "lucide-react";
import { Field, Input, NativeSelect, Textarea } from "../../ui";
import { FeedbackNotice } from "./FeedbackNotice";
import { FilePicker } from "./FilePicker";
import { SaveRow } from "./SaveRow";
import { FieldGroup, FieldPair, FieldStack, SettingsSection } from "./SettingsSection";
import type { FormChange, SettingsForm, SettingsNotice, SettingsTournament } from "./types";
import styles from "./DetailsSection.module.css";

type DetailsSectionProps = {
  form: SettingsForm;
  tournament: SettingsTournament;
  saving: boolean;
  uploadingRulebook: boolean;
  saveNotice: SettingsNotice | null | undefined;
  rulebookNotice: SettingsNotice | null | undefined;
  onChange: FormChange;
  onSave: () => void;
  onRulebookSelect: (file: File) => void;
  onDismissSaveNotice: () => void;
  onDismissRulebookNotice: () => void;
};

export function DetailsSection({
  form,
  tournament,
  saving,
  uploadingRulebook,
  saveNotice,
  rulebookNotice,
  onChange,
  onSave,
  onRulebookSelect,
  onDismissSaveNotice,
  onDismissRulebookNotice,
}: DetailsSectionProps) {
  const rulebookUrl = tournament.reglamentoUrl;
  return (
    <SettingsSection title="Detalles y reglamento" description="Lo que equipos y seguidores necesitan saber antes de inscribirse.">
      <FieldStack>
        <Field label="Descripción">
          <Textarea
            value={form.descripcion}
            placeholder="Habla sobre el torneo, reglas básicas, etc."
            onChange={(event) => onChange("descripcion", event.target.value)}
          />
        </Field>
        <FieldPair>
          <Field label="Contacto">
            <Input type="text" value={form.contacto} placeholder="WhatsApp / Celular" onChange={(event) => onChange("contacto", event.target.value)} />
          </Field>
          <Field label="Premios">
            <Input type="text" value={form.premios} placeholder="Ej. $1.000.000 + Trofeo" onChange={(event) => onChange("premios", event.target.value)} />
          </Field>
        </FieldPair>
        <Field label="Visibilidad">
          <NativeSelect value={form.visibilidad} onChange={(event) => onChange("visibilidad", event.target.value === "privado" ? "privado" : "publico")}>
            <option value="publico">Público</option>
            <option value="privado">Privado</option>
          </NativeSelect>
        </Field>
      </FieldStack>

      <SaveRow noticeId="ajustes-guardar-detalles" saving={saving} notice={saveNotice} onSave={onSave} onDismissNotice={onDismissSaveNotice} />

      <FieldGroup label="Reglamento (PDF o DOC)">
        {rulebookUrl ? (
          <a className={styles.link} href={rulebookUrl} target="_blank" rel="noreferrer">
            Ver reglamento actual
            <ExternalLink aria-hidden="true" />
          </a>
        ) : (
          <p className={styles.empty}>Aún no has subido el reglamento.</p>
        )}
        <div className={styles.pick}>
          <FilePicker label={rulebookUrl ? "Reemplazar reglamento" : "Subir reglamento"} icon={<Upload />} loading={uploadingRulebook} onSelect={onRulebookSelect} />
        </div>
        <FeedbackNotice notice={rulebookNotice} onDismiss={onDismissRulebookNotice} />
      </FieldGroup>
    </SettingsSection>
  );
}
