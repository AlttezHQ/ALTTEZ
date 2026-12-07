import { describe, expect, it } from "vitest";
import { evaluateAdvance } from "../advance";
import { createInitialState } from "../initial";
import type { WizardCategory, WizardState } from "../types";

const filledState = (): WizardState => ({
  ...createInitialState(),
  data: { ...createInitialState().data, nombre: "Copa", temporada: "2027", fechaInicio: "2027-01-01", fechaFin: "2027-02-01", organizador: "Club", sedePrincipal: "Cancha" },
});
const category: WizardCategory = { id: "sub9", nombre: "Sub-9" };

describe("evaluateAdvance", () => {
  it("blocks step 1 with missing required fields and returns field errors", () => {
    const result = evaluateAdvance(createInitialState());

    expect(result).toEqual({ status: "blocked", actions: [{ type: "setStep1Errors", errors: { nombre: true, temporada: true, fechaInicio: true, fechaFin: true, organizador: true, sedePrincipal: true } }] });
  });

  it("blocks a complete step 1 without categories with the category warning", () => {
    const result = evaluateAdvance(filledState());

    expect(result).toEqual({ status: "blocked", actions: [{ type: "setStep1Errors", errors: {} }], toast: { message: "Agrega al menos una categoría para continuar.", type: "warning" } });
  });

  it("advances from step 1 and activates the first category", () => {
    const state = filledState();
    state.data.categorias = [category];

    expect(evaluateAdvance(state)).toEqual({ status: "advance", actions: [{ type: "setStep1Errors", errors: {} }, { type: "setActiveCategory", catId: "sub9" }, { type: "goToStep", step: 2 }] });
  });

  it("blocks step 2 when a category has fewer than two teams", () => {
    const state = filledState();
    state.step = 2;
    state.data.categorias = [category];
    state.teams = { sub9: [{ id: "t1", name: "Lobos" }] };

    expect(evaluateAdvance(state)).toEqual({ status: "blocked", actions: [], toast: { message: "Hay categorías con menos de 2 equipos. Elimina las categorías vacías o agrega más equipos.", type: "warning" } });
  });

  it("commits counts and advances from step 2 when every category has enough teams", () => {
    const state = filledState();
    state.step = 2;
    state.data.categorias = [category];
    state.teams = { sub9: [{ id: "t1", name: "Lobos" }, { id: "t2", name: "Pumas" }] };

    expect(evaluateAdvance(state)).toEqual({ status: "advance", actions: [{ type: "commitTeamCounts" }, { type: "goToStep", step: 3 }], toast: undefined });
  });

  it("auto-configures pending step 3 categories and returns the existing information toast", () => {
    const state = filledState();
    state.step = 3;
    state.data.categorias = [category];

    expect(evaluateAdvance(state)).toEqual({
      status: "advance",
      actions: [{ type: "configurePending", ids: ["sub9"] }, { type: "goToStep", step: 4 }],
      toast: { message: "Mantuvimos «Grupos + fase final», la opción que veías, en: Sub-9. Puedes cambiarla desde el resumen.", type: "info" },
    });
  });

  it("advances a valid later step without extra actions", () => {
    const state = filledState();
    state.step = 6;

    expect(evaluateAdvance(state)).toEqual({ status: "advance", actions: [{ type: "goToStep", step: 7 }], toast: undefined });
  });

  it("returns submit at step 7", () => {
    const state = filledState();
    state.step = 7;

    expect(evaluateAdvance(state)).toEqual({ status: "submit", actions: [] });
  });
});
