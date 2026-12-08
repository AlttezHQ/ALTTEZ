import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LiveSummary } from "../../chrome/LiveSummary";
import { evaluateAdvance } from "../../state/advance";
import { estimateFor, fixturesFor, summarize } from "../../state/derived";
import { createInitialState, stateFromInitialData } from "../../state/initial";
import { wizardReducer } from "../../state/reducer";
import type { CategoryStructure, WizardState } from "../../state/types";
import FormatStep from "../../steps/FormatStep";

const wizard = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("../../WizardProvider", () => ({ useWizard: () => wizard.current }));

function makeState(teamCount: number, structure?: CategoryStructure): WizardState {
  const state = createInitialState({ categorias: [{ id: "general", nombre: "General", teams: teamCount }] });
  state.catId = "general";
  state.teams = { general: Array.from({ length: teamCount }, (_, index) => ({ id: index + 1, name: `Equipo ${index + 1}` })) };
  if (structure) state.structures = { general: structure };
  return state;
}

function render(state: WizardState) {
  const estimate = estimateFor(state.data, state.teams, state.structures);
  wizard.current = {
    state,
    estimate,
    fixtures: fixturesFor(state.data, state.teams, state.structures),
    dispatch: vi.fn(),
    applyRecommendedToAll: vi.fn(),
  };
  const format = renderToStaticMarkup(createElement(FormatStep));
  const summary = renderToStaticMarkup(createElement(LiveSummary, { state, summary: summarize(state), estimate }));
  return { format, summary };
}

function readNumbers({ format, summary }: { format: string; summary: string }) {
  const selectedCard = format.match(/aria-checked="true"[^>]*>(.*?)<\/button>/)?.[1]?.replace(/<[^>]+>/g, "");
  const card = selectedCard?.match(/(\d+) partidos? en (\d+) jornadas?/)?.slice(1).map(Number);
  const line = format.match(/\d+ equipos? · (\d+) partidos? · (\d+) jornadas?/)?.slice(1).map(Number);
  const matches = Number(summary.match(/<dt>Partidos estimados<\/dt><dd>(\d+)/)?.[1]);
  const rounds = Number(summary.match(/<dt>Jornadas<\/dt><dd>(\d+)/)?.[1]);
  return { card, line, summary: [matches, rounds] };
}

describe("one estimate for the format cards, the line under them and the summary", () => {
  beforeEach(() => {
    wizard.current = null;
  });

  it.each([4, 5, 6, 8])("%i teams with no format chosen yet: the preselected card, the line and the summary agree", teamCount => {
    const { card, line, summary } = readNumbers(render(makeState(teamCount)));

    expect(card).toHaveLength(2);
    expect(line).toEqual(card);
    expect(summary).toEqual(card);
  });

  it("preselects the recommended format when none is chosen yet", () => {
    const { format } = render(makeState(6));
    const selected = format.match(/aria-checked="true"[^>]*>(.*?)<\/button>/)?.[1] ?? "";
    expect(selected).toContain("Todos contra todos");
    expect(selected).toContain("Recomendado");
  });

  it("8 teams in 3 groups: the card, the line and the summary agree", () => {
    const { card, line, summary } = readNumbers(render(makeState(8, { format: "grupos_playoffs", groupsCount: 3, status: "configured" })));

    expect(card).toEqual([12, 6]);
    expect(line).toEqual(card);
    expect(summary).toEqual(card);
  });

  it("a configured knockout category shows the same numbers on its card, the line and the summary", () => {
    const { card, line, summary } = readNumbers(render(makeState(6, { format: "eliminacion", status: "configured" })));

    expect(line).toEqual(card);
    expect(summary).toEqual(card);
  });

  it("a saved eight-team league keeps the league card selected after advancing without touching it", () => {
    const saved = stateFromInitialData({
      categorias: [{ id: "general", nombre: "General", format: "liguilla" }],
      equipos: Array.from({ length: 8 }, (_, index) => ({ id: `t${index}`, nombre: `Equipo ${index}`, grupo: "General" })),
    }, createInitialState());
    saved.catId = "general";
    saved.step = "format";
    const selectedCard = (state: WizardState) =>
      render(state).format.match(/aria-checked="true"[^>]*>(.*?)<\/button>/)?.[1]?.replace(/<[^>]+>/g, "");

    const before = selectedCard(saved);
    const advanced = evaluateAdvance(saved).actions.reduce(wizardReducer, saved);

    expect(before).toContain("Todos contra todos");
    expect(selectedCard(advanced)).toBe(before);
    expect(advanced.structures.general.format).toBe("liguilla");
  });

  it("a hand-added liguilla shows the league legs control, not the knockout one", () => {
    const { format } = render(makeState(8, { format: "liguilla", vueltas: 1, faseFinal: "final", status: "configured" }));

    expect(format).toContain('aria-label="Vueltas"');
    expect(format).not.toContain("Partidos por eliminatoria");
  });
});
