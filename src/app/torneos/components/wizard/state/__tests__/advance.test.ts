import { describe, expect, it } from "vitest";
import { evaluateAdvance } from "../advance";
import { createInitialState } from "../initial";
import type { WizardCategory, WizardState } from "../types";

const filledState = (): WizardState => ({
  ...createInitialState(),
  data: { ...createInitialState().data, nombre: "Copa", fechaInicio: "2027-01-01", fechaFin: "2027-02-01" },
});
const category: WizardCategory = { id: "sub9", nombre: "Sub-9" };

describe("evaluateAdvance", () => {
  it("requires only tournament name and dates in basics", () => {
    const state = filledState();
    state.data.nombre = "";
    expect(evaluateAdvance(state)).toEqual({
      status: "blocked",
      actions: [{ type: "setStep1Errors", errors: { nombre: true } }],
    });
  });

  it("advances basics without requiring organizer, venue, or categories", () => {
    const state = filledState();
    state.data.categorias = [];
    expect(evaluateAdvance(state)).toEqual({
      status: "advance",
      actions: [{ type: "setStep1Errors", errors: {} }, { type: "goToStep", step: "teams" }],
      toast: undefined,
    });
  });

  it("requires at least one category with two teams before advancing", () => {
    const state = filledState();
    state.step = "teams";
    state.data.categorias = [category];
    state.teams = { sub9: [{ id: "t1", name: "Lobos" }] };
    expect(evaluateAdvance(state).status).toBe("blocked");
  });

  it("commits actual team counts and advances by id", () => {
    const state = filledState();
    state.step = "teams";
    state.data.categorias = [category];
    state.teams = { sub9: [{ id: "t1", name: "Lobos" }, { id: "t2", name: "Pumas" }] };
    expect(evaluateAdvance(state)).toEqual({
      status: "advance",
      actions: [{ type: "commitTeamCounts" }, { type: "goToStep", step: "format" }],
      toast: undefined,
    });
  });

  it("auto-configures pending categories and names the recommended format", () => {
    const state = filledState();
    state.step = "format";
    state.data.categorias = [category];
    state.teams = { sub9: Array.from({ length: 8 }, (_, i) => ({ id: i, name: `Equipo ${i}` })) };
    expect(evaluateAdvance(state)).toMatchObject({
      status: "advance",
      actions: [{ type: "configurePending", ids: ["sub9"] }, { type: "goToStep", step: "schedule" }],
      toast: { message: "Configuramos el formato recomendado: Sub-9: Grupos + fase final.", type: "info" },
    });
  });

  it("requires an active schedule day but does not require referees", () => {
    const state = filledState();
    state.data.horarios = state.data.horarios.map(day => ({ ...day, activo: false }));
    state.step = "schedule";
    expect(evaluateAdvance(state).status).toBe("blocked");
    state.data.horarios[0].activo = true;
    expect(evaluateAdvance(state)).toMatchObject({ status: "advance", actions: [{ type: "goToStep", step: "calendar" }] });
  });

  it("submits at calendar and does not advance beyond done", () => {
    const state = filledState();
    state.step = "calendar";
    expect(evaluateAdvance(state)).toEqual({ status: "submit", actions: [] });
    state.step = "done";
    expect(evaluateAdvance(state)).toEqual({ status: "complete", actions: [] });
  });
});
