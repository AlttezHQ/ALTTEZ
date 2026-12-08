import { Field, Input, NativeSelect } from "../../ui";
import { FieldPair, FieldStack, SettingsSection } from "./SettingsSection";
import { SaveRow } from "./SaveRow";
import type { FormChange, SettingsForm, SettingsNotice } from "./types";

const SPORTS = ["Fútbol", "Básquet", "Vóleibol", "Tenis", "Pádel", "Rugby", "Otro"];

type BasicInfoSectionProps = {
  form: SettingsForm;
  saving: boolean;
  notice: SettingsNotice | null | undefined;
  onChange: FormChange;
  onSave: () => void;
  onDismissNotice: () => void;
};

export function BasicInfoSection({ form, saving, notice, onChange, onSave, onDismissNotice }: BasicInfoSectionProps) {
  const sports = SPORTS.includes(form.deporte) ? SPORTS : [form.deporte, ...SPORTS];
  return (
    <SettingsSection title="Información básica" description="Nombre, deporte y fechas con los que tu torneo aparece en las listas.">
      <FieldStack>
        <Field label="Nombre del torneo">
          <Input type="text" value={form.nombre} onChange={(event) => onChange("nombre", event.target.value)} />
        </Field>
        <FieldPair>
          <Field label="Deporte">
            <NativeSelect value={form.deporte} onChange={(event) => onChange("deporte", event.target.value)}>
              {sports.map((sport) => (
                <option key={sport} value={sport}>{sport}</option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Temporada">
            <Input type="text" value={form.temporada} placeholder="Ej: 2026-I" onChange={(event) => onChange("temporada", event.target.value)} />
          </Field>
        </FieldPair>
        <FieldPair>
          <Field label="Fecha de inicio">
            <Input type="date" value={form.fechaInicio} onChange={(event) => onChange("fechaInicio", event.target.value)} />
          </Field>
          <Field label="Fecha de fin">
            <Input type="date" value={form.fechaFin} onChange={(event) => onChange("fechaFin", event.target.value)} />
          </Field>
        </FieldPair>
        <FieldPair>
          <Field label="Organizador">
            <Input type="text" value={form.organizador} onChange={(event) => onChange("organizador", event.target.value)} />
          </Field>
          <Field label="Sede principal">
            <Input type="text" value={form.sedePrincipal} onChange={(event) => onChange("sedePrincipal", event.target.value)} />
          </Field>
        </FieldPair>
      </FieldStack>
      <SaveRow noticeId="ajustes-guardar-basico" saving={saving} notice={notice} onSave={onSave} onDismissNotice={onDismissNotice} />
    </SettingsSection>
  );
}
