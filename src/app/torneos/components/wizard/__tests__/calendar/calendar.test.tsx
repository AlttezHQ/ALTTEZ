import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { estimateFor, fixturesFor } from "../../state/derived";
import { createInitialState } from "../../state/initial";
import type { WizardState } from "../../state/types";
import CalendarStep from "../../steps/CalendarStep";
import { wizardReducer } from "../../state/reducer";
import { changeCalendarStartDate, filterCalendarCategories, toggleSelectedJornada } from "../../steps/calendar/model";

const wizard = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("../../WizardProvider", () => ({ useWizard: () => wizard.current }));

function makeState(): WizardState {
  const state = createInitialState({
    fechaInicio: "2027-03-01",
    categorias: [
      { id: "sub-10", nombre: "Sub-10", teams: 4 },
      { id: "sub-12", nombre: "Sub-12", teams: 4 },
    ],
  });
  state.teams = {
    "sub-10": ["Lobos", "Pumas", "Cóndores", "Halcones"].map((name, index) => ({ id: `a${index}`, name })),
    "sub-12": ["Norte", "Sur", "Este", "Oeste"].map((name, index) => ({ id: `b${index}`, name })),
  };
  return state;
}

function renderCalendar(state: WizardState) {
  const estimate = estimateFor(state.data, state.teams, state.structures);
  wizard.current = {
    state,
    estimate,
    fixtures: fixturesFor(state.data, state.teams, state.structures),
    update: vi.fn(),
    goToStep: vi.fn(),
  };
  return renderToStaticMarkup(<CalendarStep />);
}

describe("calendar preview", () => {
  beforeEach(() => {
    wizard.current = null;
  });

  it("filters match rows to the selected category", () => {
    const state = makeState();
    const categories = filterCalendarCategories(state.data.categorias, "sub-12");
    const fixtures = fixturesFor(state.data, state.teams, state.structures);
    const rows = categories.flatMap(({ category, categoryIndex }) =>
      (fixtures[categoryIndex][0] ?? []).map(match => `${category.nombre}: ${match.home.name} vs ${match.away.name}`),
    );
    expect(rows).toHaveLength(fixtures[1][0].length);
    expect(rows.every(row => row.startsWith("Sub-12:"))).toBe(true);
    expect(rows.some(row => row.startsWith("Sub-10:"))).toBe(false);
  });

  it("changes the start date through the wizard update and recalculates the estimate", () => {
    let state = makeState();
    changeCalendarStartDate((key, value) => {
      state = wizardReducer(state, { type: "updateField", key, value });
    }, "2027-04-05");
    expect(state.data.fechaInicio).toBe("2027-04-05");
    expect(estimateFor(state.data, state.teams, state.structures).startDate).toBe("2027-04-05");
  });

  it("moves the selected jornada expansion and lets the current one collapse", () => {
    const next = toggleSelectedJornada(1, 2);
    expect(next).toBe(2);
    expect(toggleSelectedJornada(next, 2)).toBe(0);
  });

  it("starts with only the selected jornada expanded and explains when the fixture is generated", () => {
    const markup = renderCalendar(makeState());
    expect(markup).toContain("Este es un avance: el fixture se genera cuando abras el torneo en Gestión de Partidos.");
    expect(markup.match(/aria-expanded="true"/g)).toHaveLength(1);
    expect(markup).toContain("Lobos");
  });

  it("uses singular and plural match labels and leaves the step heading to the shell", () => {
    const markup = renderCalendar(makeState());
    expect(markup).toContain("partidos");
    expect(markup).not.toContain("<h2");
    expect(markup).not.toContain("1 partidos");
  });
});
