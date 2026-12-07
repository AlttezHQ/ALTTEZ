import { describe, expect, it } from "vitest";
import { createInitialState, mapInitialData, stateFromDraft, stateFromInitialData, stateWithoutDraft } from "../initial";

const initial = {
  categorias: [{ id: 9, nombre: "Sub-9", format: "grupos_playoffs", groupsCount: 3, groupLegs: 2, qualifyPerGroup: 1 }, { id: 11, nombre: "Sub-11", format: "eliminacion" }],
  equipos: [
    { id: "team-9", nombre: "Lobos", grupo: "Sub-9", delegado: "Ana", escudo: "wolf.png", jugadores: [{ id: 1 }] },
    { id: "team-11", nombre: "Pumas", grupo: "Sub-11" },
  ],
};

describe("wizard initial state", () => {
  it("maps tournament categories, structures, and teams by category ID", () => {
    const mapped = mapInitialData(initial);

    expect(mapped.structures["9"]).toMatchObject({ format: "grupos_playoffs", groupsCount: 3, groupLegs: 2, qualifyPerGroup: 1 });
    expect(mapped.teams["9"]).toEqual([{ id: "team-9", name: "Lobos", delegate: "Ana", logo: "wolf.png", color: null, players: 1, jugadores: [{ id: 1 }], estado: "activo" }]);
    expect(mapped.teams["11"][0]).toMatchObject({ id: "team-11", name: "Pumas", players: 0, estado: "activo" });
  });

  it("builds edit state with mapped teams and an active, collapsed category selection", () => {
    const current = createInitialState();
    const result = stateFromInitialData({ ...initial, nombre: "Torneo" }, current);

    expect(result.data.nombre).toBe("Torneo");
    expect(result.teams["9"].map(team => team.name)).toEqual(["Lobos"]);
    expect(result.catId).toBe(9);
    expect(result.collapsedCats).toEqual({ "9": false, "11": true });
    expect(result.isLoaded).toBe(true);
  });

  it("loads draft data, sorts categories, and activates the first category as saved (the original behavior)", () => {
    const current = createInitialState();
    const result = stateFromDraft({
      step: 5,
      data: { ...current.data, categorias: [{ id: "11", nombre: "Sub-11" }, { id: "9", nombre: "Sub-9" }] },
      structures: { "9": { format: "liga" } },
      teams: { "9": [{ id: "t1", name: "Lobos" }] },
    }, current);

    expect(result.step).toBe(5);
    expect(result.data.categorias.map(category => category.nombre)).toEqual(["Sub-9", "Sub-11"]);
    expect(result.catId).toBe("11");
    expect(result.collapsedCats).toEqual({ "11": false, "9": true });
    expect(result.structures["9"]).toEqual({ format: "liga" });
    expect(result.teams["9"]).toEqual([{ id: "t1", name: "Lobos" }]);
    expect(result.isLoaded).toBe(true);
  });

  it("marks a no-draft state loaded and activates its first category", () => {
    const current = createInitialState({ categorias: [{ id: "a", nombre: "A" }, { id: "b", nombre: "B" }] });
    const result = stateWithoutDraft(current);

    expect(result.catId).toBe("a");
    expect(result.collapsedCats).toEqual({ a: false, b: true });
    expect(result.isLoaded).toBe(true);
  });
});
