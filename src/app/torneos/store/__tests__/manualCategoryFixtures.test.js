import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCategories } from "../../components/wizard/state/categories";
import { selectFixturesPageViewModel } from "../../domain/fixtures/fixtureSelectors";

vi.mock("../../services/torneosService", () => ({
  saveCategorias: async () => ({ ok: true }),
}));
vi.mock("../../../../shared/ui/Toast", () => ({ showToast: () => {} }));

const { useTorneosStore } = await import("../useTorneosStore");

const input = {
  allSedes: [],
  allArbitros: [],
  allTorneos: [{ id: "t1" }],
  stateConfig: {},
  colors: { primary: "#000", border: "#000" },
  filters: { filterJornada: "Todas las jornadas", filterQuery: "", filterEstado: "Todos los estados", expandedDates: {} },
};

describe("fixtures of a category created by hand in the wizard", () => {
  beforeEach(() => {
    useTorneosStore.setState({ categorias: [], partidos: [], equipos: [] });
  });

  it("lists every generated match in the match management view", async () => {
    const [created] = createCategories(["Sub-13"]);
    await useTorneosStore.getState().agregarCategorias("t1", [{ id: created.id, nombre: created.nombre, format: "grupos_playoffs" }]);
    const [category] = useTorneosStore.getState().categorias;
    const teams = ["a", "b", "c", "d"].map((id) => ({ id, torneoId: "t1", nombre: id.toUpperCase(), grupo: id < "c" ? "A" : "B" }));
    const generated = [
      { id: "m1", equipoLocalId: "a", equipoVisitaId: "b", grupo: "A", ronda: 1 },
      { id: "m2", equipoLocalId: "c", equipoVisitaId: "d", grupo: "B", ronda: 1 },
    ].map((match) => ({ ...match, torneoId: "t1", categoriaId: category.id }));

    const viewModel = selectFixturesPageViewModel({
      ...input,
      torneoActivoId: "t1",
      selectedCategory: "Sub-13",
      allCategorias: useTorneosStore.getState().categorias,
      allEquipos: teams,
      allPartidos: generated,
    });

    expect(viewModel.fixtureTab.stats.totalMatches).toBe(generated.length);
    expect(viewModel.fixtureTab.groups.flatMap((group) => group.matches)).toHaveLength(generated.length);
  });
});
