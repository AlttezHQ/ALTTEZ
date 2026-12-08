import { describe, expect, it } from "vitest";
import { createInitialState } from "../initial";
import { wizardReducer } from "../reducer";
import { serializeDraft } from "../draft";
import type { WizardCategory, WizardTeam } from "../types";

const category = (id: string | number, nombre: string): WizardCategory => ({ id, nombre });
const team = (id: string | number, name: string): WizardTeam => ({ id, name });

describe("wizardReducer", () => {
  it("updateField changes one value and clears only that field's error", () => {
    const state = { ...createInitialState(), step1Errors: { nombre: true, temporada: true } };
    const next = wizardReducer(state, { type: "updateField", key: "nombre", value: "Copa" });

    expect(next.data.nombre).toBe("Copa");
    expect(next.step1Errors).toEqual({ temporada: true });
  });

  it("updateData keeps age categories in natural numeric order", () => {
    const state = createInitialState({ categorias: [category("11", "Sub-11"), category("9", "Sub-9")] });
    const next = wizardReducer(state, { type: "updateData", updater: current => ({ ...current, descripcion: "Actualizada" }) });

    expect(next.data.descripcion).toBe("Actualizada");
    expect(next.data.categorias.map(item => item.nombre)).toEqual(["Sub-9", "Sub-11"]);
  });

  it("updateStructure defaults a new category to the tournament format", () => {
    const state = createInitialState({ formato: "eliminacion" });
    const next = wizardReducer(state, { type: "updateStructure", id: 42, patch: { groupsCount: 3 } });

    expect(next.structures["42"]).toEqual({ format: "eliminacion", groupsCount: 3 });
  });

  it("removeTeam deletes only the requested category's team", () => {
    const state = createInitialState({ categorias: [category("a", "A"), category("b", "B")] });
    state.teams = { a: [team("keep", "Keep"), team("remove", "Remove")], b: [team("other", "Other")] };

    const next = wizardReducer(state, { type: "removeTeam", catId: "a", teamId: "remove" });

    expect(next.teams.a.map(item => item.id)).toEqual(["keep"]);
    expect(next.teams.b).toEqual([team("other", "Other")]);
  });

  it("withdrawTeam marks the team as withdrawn and preserves its reason", () => {
    const state = createInitialState();
    state.teams = { a: [team("t1", "Lobos"), team("t2", "Pumas")] };

    const next = wizardReducer(state, { type: "withdrawTeam", catId: "a", teamId: "t1", reason: "No se presentó" });

    expect(next.teams.a).toEqual([
      { id: "t1", name: "Lobos (No se presentó)", estado: "retirado", reason: "No se presentó" },
      team("t2", "Pumas"),
    ]);
  });

  it("commitTeamCounts copies actual team totals into their categories", () => {
    const state = createInitialState({ categorias: [category("a", "A"), category(2, "B")] });
    state.teams = { a: [team("1", "Uno"), team("2", "Dos")], "2": [team("3", "Tres")] };

    const next = wizardReducer(state, { type: "commitTeamCounts" });

    expect(next.data.categorias.map(item => [item.id, item.teams])).toEqual([["a", 2], [2, 1]]);
  });

  it("configurePending configures only the requested category IDs", () => {
    const state = createInitialState();
    state.structures = { a: { format: "liga", groupsCount: 4 }, b: { format: "eliminacion" } };

    const next = wizardReducer(state, { type: "configurePending", ids: ["a"] });

    expect(next.structures).toEqual({ a: { format: "liga", groupsCount: 4, status: "configured" }, b: { format: "eliminacion" } });
  });

  it("configurePending recommends a format only for a category that has none", () => {
    const state = createInitialState();
    state.teams = { a: Array.from({ length: 8 }, (_, index) => team(index, `Equipo ${index}`)) };
    state.structures = { a: {} };

    const next = wizardReducer(state, { type: "configurePending", ids: ["a"] });

    expect(next.structures.a).toMatchObject({ format: "grupos_playoffs", status: "configured" });
  });

  it("applyRecommendedToAll configures every category for its team count", () => {
    const state = createInitialState({ categorias: [category("a", "A"), category("b", "B")] });
    state.teams = { a: [team(1, "Uno"), team(2, "Dos"), team(3, "Tres")], b: [team(4, "Cuatro")] };

    const next = wizardReducer(state, { type: "applyRecommendedToAll" });

    expect(next.structures).toEqual({
      a: { format: "todos_contra_todos", groupsCount: 1, status: "configured" },
      b: { format: "grupos_playoffs", groupsCount: 1, status: "configured" },
    });
  });

  it("reshuffleTeams uses the supplied random source and preserves every team", () => {
    const state = createInitialState();
    const original = [team("1", "Uno"), team("2", "Dos"), team("3", "Tres"), team("4", "Cuatro")];
    state.teams = { a: original };
    const values = [0, 1, 0, 1, 0, 1];
    let calls = 0;

    const next = wizardReducer(state, { type: "reshuffleTeams", random: () => values[calls++ % values.length] });

    expect(calls).toBeGreaterThan(0);
    expect(next.teams.a.map(item => item.id)).not.toEqual(original.map(item => item.id));
    expect([...next.teams.a].sort((a, b) => String(a.id).localeCompare(String(b.id)))).toEqual([...original].sort((a, b) => String(a.id).localeCompare(String(b.id))));
    expect(state.teams.a).toEqual(original);
  });

  it("applies profile defaults only to empty organizer and venue values at hydration", () => {
    const state = createInitialState({ organizador: "Guardado" });
    const next = wizardReducer(state, {
      type: "hydrate",
      source: { kind: "none", profileDefaults: { organizador: "Perfil", sedePrincipal: "Cancha del club" } },
    });
    expect(next.data.organizador).toBe("Guardado");
    expect(next.data.sedePrincipal).toBe("Cancha del club");
  });

  it("suggests a season from dates until the user edits the season", () => {
    let state = createInitialState();
    state = wizardReducer(state, { type: "updateField", key: "fechaInicio", value: "2026-12-20" });
    state = wizardReducer(state, { type: "updateField", key: "fechaFin", value: "2027-01-10" });
    expect(state.data.temporada).toBe("2026-2027");
    state = wizardReducer(state, { type: "updateField", key: "temporada", value: "Liga 2026" });
    state = wizardReducer(state, { type: "updateField", key: "fechaInicio", value: "2027-03-01" });
    expect(state.data.temporada).toBe("Liga 2026");
  });
  it("keeps created tournament details out of the persisted draft", () => {
    const state = wizardReducer(createInitialState(), {
      type: "createCompleted",
      created: { id: "torneo-1", slug: "copa-1", nombre: "Copa" },
    });
    const saved = JSON.parse(serializeDraft(state));
    expect(state.created).toEqual({ id: "torneo-1", slug: "copa-1", nombre: "Copa" });
    expect(state.step).toBe("done");
    expect(saved).not.toHaveProperty("created");
  });

  it("reset returns a blank wizard after a creation and keeps the profile defaults", () => {
    const filled = wizardReducer(
      { ...createInitialState(), isLoaded: true, seasonTouched: true, teams: { general: [team("t1", "Lobos")] }, structures: { general: { format: "eliminacion" } } },
      { type: "updateField", key: "nombre", value: "Copa" },
    );
    const done = wizardReducer(filled, { type: "createCompleted", created: { id: "torneo-1", slug: "copa-1", nombre: "Copa" } });

    const next = wizardReducer(done, { type: "reset", profileDefaults: { organizador: "Liga Norte", sedePrincipal: "Estadio" } });

    expect(next.step).toBe("basics");
    expect(next.created).toBeNull();
    expect(next.isLoaded).toBe(true);
    expect(next.data.nombre).toBe("");
    expect(next.data.organizador).toBe("Liga Norte");
    expect(next.data.sedePrincipal).toBe("Estadio");
    expect(next.teams).toEqual({});
    expect(next.structures).toEqual({});
    expect(next.seasonTouched).toBe(false);
    expect(next.catId).toBe("general");
  });
});
