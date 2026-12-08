import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = vi.hoisted(() => []);

vi.mock("../../services/torneosService", () => ({
  saveCategorias: async (torneoId, categorias) => { saved.push({ torneoId, categorias }); return { ok: true }; },
}));
vi.mock("../../../../shared/ui/Toast", () => ({ showToast: () => {} }));

const { useTorneosStore } = await import("../useTorneosStore");
const { selectCompetitionConfig, selectPosicionesByGrupo } = await import("../selectors");

const league = { id: "general", nombre: "General", format: "todos_contra_todos" };

describe("categories with the same id in different tournaments", () => {
  beforeEach(async () => {
    saved.length = 0;
    useTorneosStore.setState({ categorias: [], partidos: [], equipos: [] });
    await useTorneosStore.getState().agregarCategorias("t1", [{ ...league, pointsConfig: { win: 3, draw: 1, loss: 0 } }]);
    await useTorneosStore.getState().agregarCategorias("t2", [{ ...league, pointsConfig: { win: 2, draw: 1, loss: 0 } }]);
    saved.length = 0;
  });

  it("updates and persists only the category of the tournament it was addressed to", async () => {
    await useTorneosStore.getState().actualizarCategoria("t2", "general", { format: "grupos_playoffs" });

    const byTournament = Object.fromEntries(useTorneosStore.getState().categorias.map((c) => [c.torneoId, c.format]));
    expect(byTournament).toEqual({ t1: "todos_contra_todos", t2: "grupos_playoffs" });
    expect(saved.map((call) => [call.torneoId, call.categorias.map((c) => c.torneoId)])).toEqual([["t2", ["t2"]]]);
  });

  it("resolves the competition config inside the given tournament", () => {
    const state = useTorneosStore.getState();

    expect(selectCompetitionConfig(state, "t1", "general").pointsConfig.win).toBe(3);
    expect(selectCompetitionConfig(state, "t2", "general").pointsConfig.win).toBe(2);
    expect(selectCompetitionConfig(state, "t3", "general")).toBeNull();
  });

  it("scores standings with the points of the requested tournament's category", () => {
    const state = {
      ...useTorneosStore.getState(),
      equipos: [
        { id: "a", torneoId: "t2", nombre: "A", grupo: "General" },
        { id: "b", torneoId: "t2", nombre: "B", grupo: "General" },
      ],
      partidos: [{
        id: "m", torneoId: "t2", categoriaId: "general", fase: "grupos", grupo: "General",
        equipoLocalId: "a", equipoVisitaId: "b", golesLocal: 1, golesVisita: 0, estado: "finalizado",
      }],
    };

    const rows = Object.values(selectPosicionesByGrupo(state, "t2", "general")).flat();
    expect(rows.find((row) => row.equipoId === "a").pts).toBe(2);
  });
});
