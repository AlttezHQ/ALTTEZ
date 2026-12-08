import { describe, expect, it } from "vitest";
import { calculateProgress, summarize, suggestSeason } from "../derived";
import { createInitialState } from "../initial";

describe("wizard derived outputs", () => {
  it("increases progress according to the stable step position", () => {
    const state = createInitialState();
    const basicsProgress = calculateProgress(state);
    state.step = "schedule";
    expect(calculateProgress(state) - basicsProgress).toBe(21);
    state.step = "done";
    expect(calculateProgress(state) - basicsProgress).toBe(35);
  });

  it("summarizes required basics and team totals", () => {
    const state = createInitialState({
      nombre: "Copa", fechaInicio: "2027-01-01", fechaFin: "2027-02-01",
      categorias: [{ id: "a", nombre: "Sub-9", teams: 2 }],
    });
    state.teams = { a: [{ id: "t1", name: "Lobos" }, { id: "t2", name: "Pumas" }] };
    expect(summarize(state)).toEqual({
      totalLoaded: 2,
      totalExpected: 2,
      requiredTotal: 3,
      requiredCompleted: 3,
      items: [
        { label: "Información básica", complete: true },
        { label: "Fechas", complete: true },
      ],
    });
    state.step = "schedule";
    expect(summarize(state).items).toEqual([{ label: "Horarios", complete: true }]);
  });

  it("suggests a season from local calendar years", () => {
    expect(suggestSeason("2027-01-01", "2027-12-31")).toBe("2027");
    expect(suggestSeason("2026-12-20", "2027-01-10")).toBe("2026-2027");
    expect(suggestSeason("", "")).toBe("");
  });
});
