import { describe, expect, it } from "vitest";
import { selectFixturesPageViewModel } from "../fixtureSelectors";

const baseInput = {
  allEquipos: [],
  allPartidos: [],
  allSedes: [],
  allArbitros: [],
  allTorneos: [],
  stateConfig: {},
  colors: { primary: "#000", border: "#000" },
  filters: { filterJornada: "Todas las jornadas", filterQuery: "", filterEstado: "Todos los estados", expandedDates: {} },
};

describe("selectFixturesPageViewModel", () => {
  it("labels unscheduled matches with the category of the active tournament when ids repeat across tournaments", () => {
    const viewModel = selectFixturesPageViewModel({
      ...baseInput,
      torneoActivoId: "t1",
      selectedCategory: "Libre",
      allCategorias: [
        { id: "general", torneoId: "t1", nombre: "Libre" },
        { id: "general", torneoId: "t2", nombre: "Open" },
      ],
      scheduleReport: {
        unscheduledMatches: [{ id: "m1", torneoId: "t1", categoriaId: "general", ronda: 1 }],
      },
    });

    expect(viewModel.schedulingTab.scheduleReport?.unscheduledMatches[0].matchLabel).toMatch(/^Libre:/);
  });
});
