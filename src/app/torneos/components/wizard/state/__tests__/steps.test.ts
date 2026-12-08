import { describe, expect, it } from "vitest";
import { createInitialState } from "../initial";
import { WIZARD_STEPS, canJumpToStep, getNextStep, getPreviousStep } from "../steps";

describe("wizard step registry", () => {
  it("declares the six stable Spanish steps and navigates by id", () => {
    expect(WIZARD_STEPS.map(({ id, label }) => [id, label])).toEqual([
      ["basics", "Lo básico"], ["teams", "Equipos"], ["format", "Formato"],
      ["schedule", "Horarios"], ["calendar", "Calendario"], ["done", "Listo"],
    ]);
    expect(getNextStep("schedule")).toBe("calendar");
    expect(getPreviousStep("calendar")).toBe("schedule");
    expect(canJumpToStep("format", "teams")).toBe(true);
    expect(canJumpToStep("format", "schedule")).toBe(false);
  });

  it("validates only the required basics, teams, and schedule fields", () => {
    const state = createInitialState();
    state.data.horarios = state.data.horarios.map(day => ({ ...day, activo: false }));
    const validate = (id: string) => WIZARD_STEPS.find(step => step.id === id)!.validate(state);
    expect(validate("basics").map(issue => issue.field)).toEqual(["nombre", "fechaInicio", "fechaFin"]);
    expect(validate("teams").map(issue => issue.field)).toEqual(["teams.general"]);
    expect(validate("schedule")).toEqual([{ field: "horarios", message: "Activa al menos un día de juego." }]);
    state.data.nombre = "Copa";
    state.data.fechaInicio = "2027-01-01";
    state.data.fechaFin = "2027-02-01";
    state.data.horarios[0].activo = true;
    expect(validate("basics")).toEqual([]);
    expect(validate("schedule")).toEqual([]);
  });
});
