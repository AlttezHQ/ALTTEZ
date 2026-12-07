import { describe, expect, it } from "vitest";
import { calculateProgress, summarize } from "../derived";
import { createInitialState } from "../initial";
import type { WizardState } from "../types";

const completeState = (): WizardState => {
  const state = createInitialState({
    nombre: "Copa", temporada: "2027", fechaInicio: "2027-01-01", fechaFin: "2027-02-01", organizador: "Club", sedePrincipal: "Cancha",
    categorias: [{ id: "a", nombre: "Sub-9", teams: 2 }],
    arbitros: [{ id: "ref", name: "Árbitro" }],
  });
  state.teams = { a: [{ id: "t1", name: "Lobos" }, { id: "t2", name: "Pumas" }] };
  state.structures = { a: { format: "liga", status: "configured" } };
  return state;
};

describe("wizard derived outputs", () => {
  it("reports progress across completion thresholds", () => {
    const state = createInitialState();
    expect(calculateProgress(state)).toBe(0);

    state.data.nombre = "Copa";
    expect(calculateProgress(state)).toBe(3);

    Object.assign(state.data, { fechaInicio: "2027-01-01", fechaFin: "2027-02-01", sedePrincipal: "Cancha" });
    state.data.categorias = [{ id: "a", nombre: "Sub-9", teams: 2 }];
    state.teams = { a: [{ id: "t1", name: "Lobos" }] };
    state.data.arbitros = [{ id: "ref", name: "Árbitro" }];
    state.structures = { a: { format: "liga", status: "configured" } };
    expect(calculateProgress(state)).toBe(55);

    state.step = 5;
    expect(calculateProgress(state)).toBe(65);
    state.step = 6;
    expect(calculateProgress(state)).toBe(80);
    state.step = 7;
    expect(calculateProgress(state)).toBe(90);
  });

  it("summarizes loaded/expected teams and required information on step one", () => {
    const state = completeState();
    state.step = 1;

    expect(summarize(state)).toEqual({
      totalLoaded: 2,
      totalExpected: 2,
      requiredTotal: 6,
      requiredCompleted: 6,
      items: [
        { label: "Información básica", complete: true },
        { label: "Fechas", complete: true },
        { label: "Organizador", complete: true },
        { label: "Sede", complete: true },
      ],
    });
  });

  it("shows the current step and fallback team expectation in the summary", () => {
    const state = createInitialState({ categorias: [{ id: "a", nombre: "Sub-9" }] });
    state.step = 4;
    state.teams = { a: [{ id: "t1", name: "Lobos" }] };

    expect(summarize(state)).toEqual({
      totalLoaded: 1,
      totalExpected: 2,
      requiredTotal: 6,
      requiredCompleted: 0,
      items: [{ label: "Árbitros", complete: true }],
    });
  });
});
