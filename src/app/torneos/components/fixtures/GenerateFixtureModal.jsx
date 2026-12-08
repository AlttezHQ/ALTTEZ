import { useState } from "react";
import { Button, Dialog } from "../../ui";
import styles from "./Fixtures.module.css";

const BG = "var(--tz-surface-inset)";
const TEXT = "var(--tz-text-primary)";
const MUTED = "var(--tz-text-secondary)";
const BORDER = "var(--tz-border-subtle)";
const FONT = "var(--font-inter), system-ui, sans-serif";
export function estimateRoundRobinMatches(teamCount, groupCount = 1, legs = 1) {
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

const inputStyle = {
  width: "100%",
  padding: 10,
  borderRadius: 8,
  border: `1px solid ${BORDER}`,
  background: BG,
  fontSize: 13,
  fontFamily: FONT,
  outline: "none",
  boxSizing: "border-box",
};

export default function GenerateFixtureModal({
  torneo,
  category,
  categoryConfig,
  equipos,
  existingMatches = 0,
  onConfirm,
  onClose,
}) {
  const [ini, setIni] = useState(torneo.fechaInicio || "");
  const [fin, setFin] = useState(torneo.fechaFin || "");
  const isGroupsPlayoffs = categoryConfig?.format === "grupos_playoffs";
  const [settings, setSettings] = useState(() => ({
    groupsCount: Number(categoryConfig?.groupsCount ?? categoryConfig?.grupos ?? 1) || 1,
    groupLegs: Number(categoryConfig?.groupLegs ?? categoryConfig?.vueltas ?? 1) || 1,
    assignmentMethod: categoryConfig?.assignmentMethod ?? "auto_serpentina",
    qualifyPerGroup: Number(categoryConfig?.qualifyPerGroup ?? categoryConfig?.cpg ?? 2) || 2,
    allowBestThirds: Boolean(categoryConfig?.allowBestThirds),
    bestThirdsCount: Number(categoryConfig?.bestThirdsCount ?? 0) || 0,
  }));

  const updateSetting = (key, value) =>
    setSettings((current) => ({ ...current, [key]: value }));

  const groupsCount = settings.groupsCount;
  const groupLegs = settings.groupLegs;
  const estimatedMatches =
    equipos.length < 2
      ? 0
      : isGroupsPlayoffs
        ? estimateRoundRobinMatches(equipos.length, groupsCount, groupLegs)
        : estimateRoundRobinMatches(equipos.length, 1, groupLegs);
  const maxGroups = Math.max(1, Math.floor(equipos.length / 2));
  const canConfirm = Boolean(ini && fin && equipos.length >= 2 && (!fin || !ini || fin >= ini));

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`Generar fixture: ${category}`}
      description="Confirma el periodo para organizar las fechas de esta categoría."
    >
      <div className={styles.dialogBody}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, display: "block", marginBottom: 5 }}>
                FECHA DE INICIO
              </label>
              <input aria-label="Fecha de inicio" type="date" value={ini} onChange={(event) => setIni(event.target.value)} style={inputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, display: "block", marginBottom: 5 }}>
                FECHA DE FIN
              </label>
              <input aria-label="Fecha de fin" type="date" value={fin} onChange={(event) => setFin(event.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {isGroupsPlayoffs && (
              <div>
                <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, display: "block", marginBottom: 5 }}>
                  GRUPOS
                </label>
                <select aria-label="Grupos"
                  value={settings.groupsCount}
                  onChange={(event) => updateSetting("groupsCount", Number(event.target.value))}
                  style={inputStyle}
                >
                  {Array.from({ length: Math.min(16, maxGroups) }, (_, index) => index + 1).map((value) => (
                    <option key={value} value={value}>
                      {value} grupo{value !== 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, display: "block", marginBottom: 5 }}>
                VUELTAS
              </label>
              <select aria-label="Vueltas"
                value={settings.groupLegs}
                onChange={(event) => updateSetting("groupLegs", Number(event.target.value))}
                style={inputStyle}
              >
                <option value={1}>Una vuelta</option>
                <option value={2}>Ida y vuelta</option>
              </select>
            </div>

            {isGroupsPlayoffs && (
              <>
                <div>
                  <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, display: "block", marginBottom: 5 }}>
                    ASIGNACION
                  </label>
                  <select aria-label="Método de asignación"
                    value={settings.assignmentMethod}
                    onChange={(event) => updateSetting("assignmentMethod", event.target.value)}
                    style={inputStyle}
                  >
                    <option value="auto_serpentina">Serpentina</option>
                    <option value="auto_random">Aleatoria</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, display: "block", marginBottom: 5 }}>
                    CLASIFICAN
                  </label>
                  <select aria-label="Clasifican por grupo"
                    value={settings.qualifyPerGroup}
                    onChange={(event) => updateSetting("qualifyPerGroup", Number(event.target.value))}
                    style={inputStyle}
                  >
                    {[1, 2, 3, 4].map((value) => (
                      <option key={value} value={value}>
                        {value} por grupo
                      </option>
                    ))}
                  </select>
                </div>
                <label
                  style={{
                    gridColumn: "1 / -1",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: 12,
                    background: BG,
                    border: `1px solid ${BORDER}`,
                    borderRadius: 10,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={settings.allowBestThirds}
                    onChange={(event) => updateSetting("allowBestThirds", event.target.checked)}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>
                    Permitir mejores terceros
                  </span>
                  {settings.allowBestThirds && (
                    <input
                      aria-label="Cantidad de mejores terceros"
                      type="number"
                      min="1"
                      max="8"
                      value={settings.bestThirdsCount}
                      onChange={(event) =>
                        updateSetting("bestThirdsCount", Number(event.target.value) || 0)
                      }
                      style={{ ...inputStyle, width: 72, marginLeft: "auto" }}
                    />
                  )}
                </label>
              </>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { label: "Equipos", value: equipos.length },
              { label: "Formato", value: isGroupsPlayoffs ? `${groupsCount} grupos` : "Fixture base" },
              { label: "Vueltas", value: groupLegs },
              { label: "Partidos", value: estimatedMatches },
            ].map((item) => (
              <div
                key={item.label}
                style={{ padding: 12, background: BG, borderRadius: 10, border: `1px solid ${BORDER}` }}
              >
                <div style={{ fontSize: 10, fontWeight: 800, color: MUTED, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: TEXT, marginTop: 3 }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {existingMatches > 0 && (
            <div
              style={{
                padding: 12,
                background: "color-mix(in oklch, var(--tz-warning) 14%, transparent)",
                borderRadius: 10,
                border: `1px solid color-mix(in oklch, var(--tz-warning) 35%, transparent)`,
                color: "var(--tz-warning)",
                fontSize: 12,
                fontWeight: 700,
                lineHeight: 1.45,
              }}
            >
              Se reemplazaran {existingMatches} partido{existingMatches !== 1 ? "s" : ""} existentes de esta categoria.
            </div>
          )}
        </div>

        <div className={styles.dialogFooter}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button disabled={!canConfirm} onClick={() => onConfirm(ini, fin, settings)}>
            Generar fixture
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
