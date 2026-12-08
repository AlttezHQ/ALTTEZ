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

  describe("basics date validation", () => {
    it("blocks when the end date is before the start date and flags the end date", () => {
      const state = filledState();
      state.data.fechaInicio = "2027-03-01";
      state.data.fechaFin = "2027-02-01";
      expect(evaluateAdvance(state)).toEqual({
        status: "blocked",
        actions: [{ type: "setStep1Errors", errors: { fechaFin: true } }],
      });
    });

    it("blocks when the start date is missing", () => {
      const state = filledState();
      state.data.fechaInicio = "";
      expect(evaluateAdvance(state)).toEqual({
        status: "blocked",
        actions: [{ type: "setStep1Errors", errors: { fechaInicio: true } }],
      });
    });

    it("allows a one-day tournament", () => {
      const state = filledState();
      state.data.fechaFin = state.data.fechaInicio;
      expect(evaluateAdvance(state).status).toBe("advance");
    });
  });

  describe("schedule step validation", () => {
    const scheduleState = (): WizardState => {
      const state = filledState();
      state.step = "schedule";
      state.data.horarios = state.data.horarios.map((day, index) => ({ ...day, activo: index === 0, inicio: "09:00", fin: "18:00" }));
      return state;
    };

    it.each([-30, 0, 1.5, Number.NaN])("blocks a match duration of %s", duracion => {
      const state = scheduleState();
      state.data.duracionPartido = duracion;
      const outcome = evaluateAdvance(state);
      expect(outcome.status).toBe("blocked");
      expect(outcome.status === "blocked" && outcome.toast?.type).toBe("warning");
    });

    it.each([["10:00", "10:00"], ["18:00", "09:00"], ["", "18:00"]])("blocks an active day running %s to %s", (inicio, fin) => {
      const state = scheduleState();
      state.data.horarios[0] = { ...state.data.horarios[0], inicio, fin };
      expect(evaluateAdvance(state).status).toBe("blocked");
    });

    it("ignores the times of inactive days", () => {
      const state = scheduleState();
      state.data.horarios[1] = { ...state.data.horarios[1], inicio: "18:00", fin: "09:00" };
      expect(evaluateAdvance(state).status).toBe("advance");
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

  it("configures a category that already has a format without announcing a recommendation", () => {
    const state = filledState();
    state.step = "format";
    state.data.categorias = [category];
    state.teams = { sub9: Array.from({ length: 8 }, (_, i) => ({ id: i, name: `Equipo ${i}` })) };
    state.structures = { sub9: { format: "liguilla" } };
    expect(evaluateAdvance(state)).toEqual({
      status: "advance",
      actions: [{ type: "configurePending", ids: ["sub9"] }, { type: "goToStep", step: "schedule" }],
      toast: undefined,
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

  describe("calendar re-validation of restored drafts", () => {
    const calendarState = (): WizardState => {
      const state = filledState();
      state.step = "calendar";
      state.data.horarios = state.data.horarios.map((day, index) => ({ ...day, activo: index === 0, inicio: "09:00", fin: "18:00" }));
      return state;
    };

    it("sends a draft with reversed dates back to basics instead of submitting", () => {
      const state = calendarState();
      state.data.fechaInicio = "2027-03-01";
      state.data.fechaFin = "2027-02-01";
      const outcome = evaluateAdvance(state);
      expect(outcome).toMatchObject({ status: "blocked", actions: [{ type: "goToStep", step: "basics" }] });
      expect(outcome.status === "blocked" && outcome.toast?.type).toBe("warning");
    });

    it.each([0, -30])("sends a draft with a match duration of %s back to schedule instead of submitting", duracion => {
      const state = calendarState();
      state.data.duracionPartido = duracion;
      const outcome = evaluateAdvance(state);
      expect(outcome).toMatchObject({ status: "blocked", actions: [{ type: "goToStep", step: "schedule" }] });
      expect(outcome.status === "blocked" && outcome.toast?.type).toBe("warning");
    });

    it("sends a draft with an inverted day time range back to schedule", () => {
      const state = calendarState();
      state.data.horarios[0] = { ...state.data.horarios[0], inicio: "18:00", fin: "09:00" };
      expect(evaluateAdvance(state)).toMatchObject({ status: "blocked", actions: [{ type: "goToStep", step: "schedule" }] });
    });

    it("targets the earliest invalid step when several are invalid", () => {
      const state = calendarState();
      state.data.fechaInicio = "2027-03-01";
      state.data.fechaFin = "2027-02-01";
      state.data.duracionPartido = 0;
      expect(evaluateAdvance(state)).toMatchObject({ status: "blocked", actions: [{ type: "goToStep", step: "basics" }] });
    });

    it("still submits a valid state unchanged", () => {
      expect(evaluateAdvance(calendarState())).toEqual({ status: "submit", actions: [] });
    });
  });

  it("submits at calendar and does not advance beyond done", () => {
    const state = filledState();
    state.step = "calendar";
    expect(evaluateAdvance(state)).toEqual({ status: "submit", actions: [] });
    state.step = "done";
    expect(evaluateAdvance(state)).toEqual({ status: "complete", actions: [] });
  });
});
