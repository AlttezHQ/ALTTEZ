import { useState } from "react";
import { Badge, Button, Checkbox, Dialog, DialogFooter, Field, Input, NativeSelect, Notice } from "../../ui";
import styles from "./Fixtures.module.css";

export type FixtureSettings = {
  groupsCount: number;
  groupLegs: number;
  assignmentMethod: string;
  qualifyPerGroup: number;
  allowBestThirds: boolean;
  bestThirdsCount: number;
};
type CategoryConfig = Record<string, unknown>;
type GenerateFixtureModalProps = {
  torneo: { fechaInicio?: string | null; fechaFin?: string | null };
  category: string;
  categoryConfig?: CategoryConfig | null;
  teamCount: number;
  existingMatches?: number;
  onConfirm: (startDate: string, endDate: string, settings?: FixtureSettings) => void | Promise<void>;
  onClose: () => void;
};

export function estimateRoundRobinMatches(teamCount: number, groupCount = 1, legs = 1) {
  if (teamCount < 2) return 0;
  const groupsCount = Math.max(1, Number(groupCount) || 1);
  const baseSize = Math.floor(teamCount / groupsCount);
  const extraTeams = teamCount % groupsCount;
  let total = 0;
  for (let index = 0; index < groupsCount; index += 1) {
    const size = baseSize + (index < extraTeams ? 1 : 0);
    total += (size * (size - 1)) / 2;
  }
  return total * Math.max(1, Number(legs) || 1);
}

export default function GenerateFixtureModal({
  torneo,
  category,
  categoryConfig,
  teamCount,
  existingMatches = 0,
  onConfirm,
  onClose,
}: GenerateFixtureModalProps) {
  const [ini, setIni] = useState(torneo.fechaInicio || "");
  const [fin, setFin] = useState(torneo.fechaFin || "");
  const isGroupsPlayoffs = categoryConfig?.format === "grupos_playoffs";
  const [settings, setSettings] = useState<FixtureSettings>(() => ({
    groupsCount: Number(categoryConfig?.groupsCount ?? categoryConfig?.grupos ?? 1) || 1,
    groupLegs: Number(categoryConfig?.groupLegs ?? categoryConfig?.vueltas ?? 1) || 1,
    assignmentMethod: String(categoryConfig?.assignmentMethod ?? "auto_serpentina"),
    qualifyPerGroup: Number(categoryConfig?.qualifyPerGroup ?? categoryConfig?.cpg ?? 2) || 2,
    allowBestThirds: Boolean(categoryConfig?.allowBestThirds),
    bestThirdsCount: Number(categoryConfig?.bestThirdsCount ?? 0) || 0,
  }));
  const updateSetting = <Key extends keyof FixtureSettings>(key: Key, value: FixtureSettings[Key]) =>
    setSettings((current) => ({ ...current, [key]: value }));
  const estimatedMatches = teamCount < 2
    ? 0
    : estimateRoundRobinMatches(teamCount, isGroupsPlayoffs ? settings.groupsCount : 1, settings.groupLegs);
  const maxGroups = Math.max(1, Math.floor(teamCount / 2));
  const canConfirm = Boolean(ini && fin && teamCount >= 2 && (!fin || !ini || fin >= ini));

  return (
    <Dialog
      open
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={`Generar fixture: ${category}`}
      description="Confirma el periodo para organizar las fechas de esta categoría."
    >
      <div className={styles.dialogBody}>
        <div className={styles.generationForm}>
          <div className={styles.generationFields}>
            <Field label="Fecha de inicio">
              <Input type="date" value={ini} onChange={(event) => setIni(event.target.value)} />
            </Field>
            <Field label="Fecha de fin">
              <Input type="date" value={fin} onChange={(event) => setFin(event.target.value)} />
            </Field>
            {isGroupsPlayoffs && (
              <Field label="Grupos">
                <NativeSelect value={settings.groupsCount} onChange={(event) => updateSetting("groupsCount", Number(event.target.value))}>
                  {Array.from({ length: Math.min(16, maxGroups) }, (_, index) => index + 1).map((value) => (
                    <option key={value} value={value}>{value} grupo{value !== 1 ? "s" : ""}</option>
                  ))}
                </NativeSelect>
              </Field>
            )}
            <Field label="Vueltas">
              <NativeSelect value={settings.groupLegs} onChange={(event) => updateSetting("groupLegs", Number(event.target.value))}>
                <option value={1}>Una vuelta</option>
                <option value={2}>Ida y vuelta</option>
              </NativeSelect>
            </Field>
            {isGroupsPlayoffs && (
              <>
                <Field label="Asignación">
                  <NativeSelect value={settings.assignmentMethod} onChange={(event) => updateSetting("assignmentMethod", event.target.value)}>
                    <option value="auto_serpentina">Serpentina</option>
                    <option value="auto_random">Aleatoria</option>
                  </NativeSelect>
                </Field>
                <Field label="Clasifican">
                  <NativeSelect value={settings.qualifyPerGroup} onChange={(event) => updateSetting("qualifyPerGroup", Number(event.target.value))}>
                    {[1, 2, 3, 4].map((value) => <option key={value} value={value}>{value} por grupo</option>)}
                  </NativeSelect>
                </Field>
                <div className={styles.generationWide}>
                  <Checkbox
                    label="Permitir mejores terceros"
                    checked={settings.allowBestThirds}
                    onCheckedChange={(checked) => updateSetting("allowBestThirds", checked === true)}
                  />
                </div>
                {settings.allowBestThirds && (
                  <Field label="Cantidad de mejores terceros" className={styles.generationWide}>
                    <Input
                      type="number"
                      min="1"
                      max="8"
                      value={settings.bestThirdsCount}
                      onChange={(event) => updateSetting("bestThirdsCount", Number(event.target.value) || 0)}
                    />
                  </Field>
                )}
              </>
            )}
          </div>

          <dl className={styles.generationStats}>
            {[
              { label: "Equipos", value: teamCount },
              { label: "Formato", value: isGroupsPlayoffs ? `${settings.groupsCount} grupos` : "Fixture base" },
              { label: "Vueltas", value: settings.groupLegs },
              { label: "Partidos", value: estimatedMatches },
            ].map((item) => (
              <div className={styles.generationStat} key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          {existingMatches > 0 && (
            <Notice tone="warning">
              Se reemplazarán <Badge tone="warning">{existingMatches} partido{existingMatches !== 1 ? "s" : ""}</Badge> existentes de esta categoría.
            </Notice>
          )}
        </div>
        <DialogFooter className={styles.dialogFooter}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button disabled={!canConfirm} onClick={() => onConfirm(ini, fin, settings)}>Generar fixture</Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
}
