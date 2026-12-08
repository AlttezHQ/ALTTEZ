"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { Check, ChevronDown, Download, RotateCcw } from "lucide-react";
import { Badge, Button, Checkbox, NativeSelect, Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui";
import { CROSSING_METHOD_OPTIONS, INITIAL_ROUND_OPTIONS } from "../../../utils/competitionEngine";
import { recommendStructure } from "../../../utils/tournamentAlgorithms";
import { effectiveStructure, estimateCategory, previewGroups, resolveStructure } from "../../../utils/wizardEstimate";
import { pluralize } from "../../../utils/textFormat";
import { downloadFixturePdf } from "../exports/fixturePdf";
import { useWizard } from "../WizardProvider";
import type { CategoryStructure } from "../state/types";
import { resolveGroupsConfig } from "./format/groupsConfig";
import styles from "./format/FormatStep.module.css";

export const FORMAT_OPTIONS = [
  { id: "todos_contra_todos", label: "Todos contra todos", description: "Cada equipo juega contra todos los demás." },
  { id: "grupos_playoffs", label: "Grupos y fase final", description: "Compite en un grupo y los mejores avanzan." },
  { id: "eliminacion", label: "Eliminación directa", description: "Quien pierde queda fuera del torneo." },
] as const;

export function getFormatChoices(teamCount: number, structure: CategoryStructure | undefined) {
  const recommendation = recommendStructure(teamCount);
  const current = effectiveStructure(structure, teamCount);
  const selectedFormat = resolveStructure(current, teamCount).format;
  return FORMAT_OPTIONS.map(option => {
    const { totalMatches, rounds } = estimateCategory(option.id, teamCount, { ...current, format: option.id });
    return {
      ...option,
      selected: selectedFormat === option.id,
      recommended: recommendation.format === option.id,
      matches: totalMatches,
      rounds,
    };
  });
}

/** The legs control shown for the resolved format, bound to the field that format's estimate reads. */
export function getLegsControl(teamCount: number, structure: CategoryStructure | undefined) {
  const resolved = resolveStructure(structure, teamCount);
  return resolved.format === "todos_contra_todos"
    ? { label: "Vueltas", field: "groupLegs", value: resolved.groupLegs } as const
    : { label: "Partidos por eliminatoria", field: "playoffLegs", value: resolved.playoffLegs } as const;
}

export function selectFormat(
  dispatch: (action: { type: "updateStructure"; id: string | number; patch: Partial<CategoryStructure> }) => void,
  id: string | number,
  structure: CategoryStructure,
  format: string,
) {
  dispatch({ type: "updateStructure", id, patch: { ...structure, format, status: "configured" } });
}

export function AdvancedDisclosure({ children }: { children: ReactNode }) {
  return (
    <details className={styles.advanced}>
      <summary className={styles.advancedToggle}>
        Ajustes avanzados
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div className={styles.advancedContent}>{children}</div>
    </details>
  );
}

function FormatStep() {
  const { state, estimate, fixtures, dispatch, applyRecommendedToAll } = useWizard();
  const { data, teams, structures, catId } = state;
  const titleId = useId();
  const category = data.categorias.find(item => item.id === catId);
  const activeIndex = data.categorias.findIndex(item => item.id === catId);
  const categoryTeams = teams[String(catId)] ?? [];
  const structure = effectiveStructure<CategoryStructure>(structures[String(catId)], categoryTeams.length);
  const categoryEstimate = estimate.categories.find(item => item.id === catId);
  const currentRounds = fixtures[activeIndex] ?? [];
  const groups = previewGroups(structure, categoryTeams);
  const config = resolveGroupsConfig(structure);
  const patch = (value: Partial<CategoryStructure>) => dispatch({
    type: "updateStructure",
    id: catId,
    patch: { ...structure, ...value, status: "configured" },
  });
  const updateNumber = (key: "groupsCount" | "qualifyPerGroup", value: string) => {
    patch({ [key]: Math.max(1, Number(value) || 1) });
  };
  const updatePoints = (key: "win" | "draw" | "loss", value: string) => {
    patch({
      pointsConfig: {
        win: config.pointsWin,
        draw: config.pointsDraw,
        loss: config.pointsLoss,
        [key]: Math.max(0, Number(value) || 0),
      },
    });
  };
  const choices = getFormatChoices(categoryTeams.length, structure);
  const format = resolveStructure(structure, categoryTeams.length).format;
  const legs = getLegsControl(categoryTeams.length, structure);
  const totalMatches = categoryEstimate?.math?.totalMatches ?? 0;
  const totalRounds = categoryEstimate?.math?.totalEstimatedRounds ?? 0;

  return (
    <Tabs value={String(catId)} onValueChange={value => {
      const next = data.categorias.find(item => String(item.id) === value);
      if (next) dispatch({ type: "setActiveCategory", catId: next.id });
    }}>
      <section className={styles.root} aria-labelledby={titleId}>
        {data.categorias.length > 1 && (
          <TabsList aria-label="Categorías del torneo">
            {data.categorias.map(item => <TabsTrigger key={item.id} value={String(item.id)}>{item.nombre}</TabsTrigger>)}
          </TabsList>
        )}
        <TabsContent value={String(catId)} className={styles.panel} aria-labelledby={data.categorias.length > 1 ? undefined : titleId}>
          <header className={styles.header}>
            <h2 id={titleId}>¿Cómo jugarán?</h2>
            <Button
              className={styles.actionButton}
              variant="secondary"
              leadingIcon={<Download size={16} />}
              disabled={categoryTeams.length < 2}
              onClick={() => downloadFixturePdf({ data, structures, teams })}
            >
              <span className={styles.buttonText}>Descargar fixture en PDF</span>
            </Button>
          </header>
          {categoryTeams.length < 2 && <p className={styles.empty}>Agrega al menos 2 equipos para que la vista previa muestre partidos.</p>}
          <div className={styles.cards} role="radiogroup" aria-label={`Formato para ${category?.nombre ?? "la categoría"}`}>
                {choices.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={option.selected}
                    className={styles.option}
                    data-selected={option.selected}
                    onClick={() => selectFormat(dispatch, catId, structure, option.id)}
                  >
                    <span className={styles.optionHeading}>
                      <span className={styles.radio}>{option.selected && <Check size={14} aria-hidden="true" />}</span>
                      <strong>{option.label}</strong>
                      {option.recommended && <Badge tone="info">Recomendado</Badge>}
                    </span>
                    <span className={styles.consequence}>
                      {pluralize(option.matches, "partido", "partidos")} en {pluralize(option.rounds, "jornada", "jornadas")}
                    </span>
                  </button>
                ))}
              </div>
              <div className={styles.recommendRow}>
                <span>{pluralize(categoryTeams.length, "equipo", "equipos")} · {pluralize(totalMatches, "partido", "partidos")} · {pluralize(totalRounds, "jornada", "jornadas")}</span>
                <Button className={styles.actionButton} variant="ghost" leadingIcon={<Check size={16} />} onClick={applyRecommendedToAll}>
                  <span className={styles.buttonText}>Usar la recomendación en todas las categorías</span>
                </Button>
              </div>
              <section className={styles.preview} aria-labelledby={`${titleId}-preview`}>
                <div className={styles.sectionHeading}>
                  <div>
                    <h3 id={`${titleId}-preview`}>Primeras jornadas</h3>
                    <p>Enfrentamientos previstos según el formato elegido.</p>
                  </div>
                </div>
                {currentRounds.length === 0 ? (
                  <p className={styles.empty}>Agrega equipos para ver los cruces.</p>
                ) : currentRounds.slice(0, 3).map((round, index) => (
                  <div className={styles.round} key={`round-${index}`}>
                    <h4>Jornada {index + 1}</h4>
                    <ul>
                      {round.map((match, matchIndex) => (
                        <li key={`${match.home.id}-${match.away.id}-${matchIndex}`}>
                          <span className={styles.teamName} title={match.home.name}>{match.home.name}</span>
                          <span aria-hidden="true">vs.</span>
                          <span className={styles.teamName} title={match.away.name}>{match.away.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
              <AdvancedDisclosure>
                {format === "grupos_playoffs" && (
                  <>
                    <div className={styles.fields}>
                      <label>Número de grupos<input type="number" min="1" value={config.groupsCount} onChange={event => updateNumber("groupsCount", event.target.value)} /></label>
                      <label>Vueltas por grupo
                        <NativeSelect aria-label="Vueltas por grupo" value={String(config.groupLegs)} onChange={event => patch({ groupLegs: Number(event.target.value) })}>
                          <option value="1">Una vuelta</option><option value="2">Ida y vuelta</option>
                        </NativeSelect>
                      </label>
                      <label>Clasifican por grupo<input type="number" min="1" value={config.qualifyPerGroup} onChange={event => updateNumber("qualifyPerGroup", event.target.value)} /></label>
                    </div>
                    <div className={styles.fields}>
                      <label>Puntos por victoria<input type="number" min="0" value={config.pointsWin} onChange={event => updatePoints("win", event.target.value)} /></label>
                      <label>Puntos por empate<input type="number" min="0" value={config.pointsDraw} onChange={event => updatePoints("draw", event.target.value)} /></label>
                      <label>Puntos por derrota<input type="number" min="0" value={config.pointsLoss} onChange={event => updatePoints("loss", event.target.value)} /></label>
                    </div>
                    <label className={styles.field}>Criterios de desempate
                      <input aria-label="Criterios de desempate" value={config.tiebreakers.join(", ")} onChange={event => patch({ tiebreakers: event.target.value.split(",").map(value => value.trim()).filter(Boolean) })} />
                    </label>
                    <Checkbox
                      checked={config.allowBestThirds}
                      onCheckedChange={checked => patch({
                        allowBestThirds: checked === true,
                        bestThirdsCount: checked === true ? Math.max(1, config.bestThirdsCount) : 0,
                      })}
                      label="Incluir mejores terceros"
                      description="También pueden clasificar equipos que queden terceros en su grupo."
                    />
                    {config.allowBestThirds && (
                      <label className={styles.field}>Cantidad de mejores terceros
                        <input type="number" min="1" max={config.groupsCount} value={config.bestThirdsCount} onChange={event => patch({ bestThirdsCount: Math.min(config.groupsCount, Math.max(1, Number(event.target.value) || 1)) })} />
                      </label>
                    )}
                    <div className={styles.fields}>
                      <label>Desempate en eliminatoria
                        <NativeSelect aria-label="Desempate en eliminatoria" value={config.kTiebreak} onChange={event => patch({ knockoutTiebreakRule: event.target.value })}>
                          <option value="penalties">Penales</option><option value="extra_time">Prórroga y penales</option>
                        </NativeSelect>
                      </label>
                      <label>Ronda inicial
                        <NativeSelect aria-label="Ronda inicial" value={config.initRound} onChange={event => patch({ initialKnockoutRound: event.target.value })}>
                          {INITIAL_ROUND_OPTIONS.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                        </NativeSelect>
                      </label>
                      <label>Tipo de cruce
                        <NativeSelect aria-label="Tipo de cruce" value={config.crossMethod} onChange={event => patch({ crossingMethod: event.target.value })}>
                          {CROSSING_METHOD_OPTIONS.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
                        </NativeSelect>
                      </label>
                      <label>Partidos de eliminatoria
                        <NativeSelect aria-label="Partidos de eliminatoria" value={String(structure.playoffLegs ?? 1)} onChange={event => patch({ playoffLegs: Number(event.target.value) })}>
                          <option value="1">Partido único</option><option value="2">Ida y vuelta</option>
                        </NativeSelect>
                      </label>
                      <label>Final
                        <NativeSelect aria-label="Final" value={String(structure.finalLegs ?? 1)} onChange={event => patch({ finalLegs: Number(event.target.value) })}>
                          <option value="1">Partido único</option><option value="2">Ida y vuelta</option>
                        </NativeSelect>
                      </label>
                    </div>
                    <div className={styles.groupsHeading}>
                      <h4>Distribución de equipos</h4>
                      <Button className={styles.actionButton} variant="secondary" leadingIcon={<RotateCcw size={16} />} onClick={() => dispatch({ type: "reshuffleTeams", random: Math.random })}>
                        <span className={styles.buttonText}>Re-sortear equipos</span>
                      </Button>
                    </div>
                    <div className={styles.groups}>
                      {groups.map(group => (
                        <section key={group.label}>
                          <h5>Grupo {group.label}</h5>
                          <ul>{group.teams.map((team, index) => <li key={`${team.id}-${index}`}>{team.name}</li>)}</ul>
                        </section>
                      ))}
                    </div>
                  </>
                )}
                {format !== "grupos_playoffs" && (
                  <div className={styles.fields}>
                    <label>{legs.label}
                      <NativeSelect
                        aria-label={legs.label}
                        value={String(legs.value)}
                        onChange={event => patch({ [legs.field]: Number(event.target.value) })}
                      >
                        <option value="1">Una</option><option value="2">Ida y vuelta</option>
                      </NativeSelect>
                    </label>
                    {format === "eliminacion" && (
                      <>
                        <label>Final
                          <NativeSelect aria-label="Final" value={String(structure.finalLegs ?? 1)} onChange={event => patch({ finalLegs: Number(event.target.value) })}>
                            <option value="1">Partido único</option><option value="2">Ida y vuelta</option>
                          </NativeSelect>
                        </label>
                        <label>Desempate en eliminatoria
                          <NativeSelect aria-label="Desempate en eliminatoria" value={config.kTiebreak} onChange={event => patch({ knockoutTiebreakRule: event.target.value })}>
                            <option value="penalties">Penales</option><option value="extra_time">Prórroga y penales</option>
                          </NativeSelect>
                        </label>
                      </>
                    )}
                  </div>
                )}
              </AdvancedDisclosure>
        </TabsContent>
      </section>
    </Tabs>
  );
}

export default FormatStep;
