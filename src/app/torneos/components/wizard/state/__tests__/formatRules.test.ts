import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../../services/torneosService", () => ({
  saveCategorias: vi.fn(async () => ({ ok: true })),
  saveArbitros: vi.fn(async () => ({ ok: true })),
}));

import * as svc from "../../../../services/torneosService";
import { useTorneosStore } from "../../../../store/useTorneosStore";
import { createInitialState, mapInitialData, stateFromInitialData } from "../initial";
import { buildCategoryPayload, createTournament, updateTournament, type TorneosStorePort } from "../submit";
import type { CategoryStructure, WizardData } from "../types";

const RULES = {
  pointsConfig: { win: 5, draw: 2, loss: 0 },
  tiebreakers: ["points", "h2h", "goal_diff"],
  allowBestThirds: true,
  bestThirdsCount: 1,
  assignmentMethod: "manual",
  crossingMethod: "manual",
  knockoutTiebreakRule: "extra_time",
  initialKnockoutRound: "semifinal",
};

const structure: CategoryStructure = {
  format: "grupos_playoffs", status: "configured", groupsCount: 4, groupLegs: 1, qualifyPerGroup: 2, playoffLegs: 1, finalLegs: 1,
  ...RULES,
};

const data: WizardData = {
  ...createInitialState().data,
  nombre: "Copa",
  formato: "grupos_playoffs",
  categorias: [{ id: "libre", nombre: "Libre", teams: 8 }],
  arbitros: [{ id: "w1", name: "Ana Ruiz" }, { id: "w2", name: "Beto Paz" }],
};

function fakeStore(partidos: { arbitroId?: unknown }[] = []) {
  const calls: [string, unknown[]][] = [];
  const record = (name: string) => async (...args: unknown[]) => { calls.push([name, args]); };
  const store = {
    crearTorneo: async (d: WizardData) => ({ id: "t1", slug: "copa", nombre: d.nombre }),
    agregarSede: record("agregarSede"),
    agregarCategorias: record("agregarCategorias"),
    agregarMuchosEquipos: record("agregarMuchosEquipos"),
    actualizarTorneo: record("actualizarTorneo"),
    actualizarSchedulingConfig: record("actualizarSchedulingConfig"),
    actualizarCategoria: record("actualizarCategoria"),
    agregarArbitro: record("agregarArbitro"),
    eliminarArbitro: record("eliminarArbitro"),
    partidos,
  } as unknown as TorneosStorePort;
  return { store, calls };
}

describe("format and schedule rules reach the store", () => {
  it("sends the chosen rules and creates the referees when creating a tournament", async () => {
    const { store, calls } = fakeStore();
    await createTournament(store, { data, structures: { libre: structure }, teams: {} });

    const [, [, categories]] = calls.find(([name]) => name === "agregarCategorias")!;
    expect(categories).toEqual([expect.objectContaining(RULES)]);
    expect(calls.filter(([name]) => name === "agregarArbitro").map(([, args]) => args)).toEqual([
      ["t1", { nombre: "Ana Ruiz" }],
      ["t1", { nombre: "Beto Paz" }],
    ]);
  });

  it("sends the chosen rules for existing categories and creates only new referees when editing", async () => {
    const { store, calls } = fakeStore();
    await updateTournament(
      store,
      { id: "t1", categorias: [{ id: "libre", nombre: "Libre" }], arbitros: [{ id: "w1", name: "Ana Ruiz" }, { id: "w3", name: "Quitado" }] },
      { data, structures: { libre: structure }, teams: {} },
    );

    expect(calls.find(([name]) => name === "actualizarCategoria")![1]).toEqual(["t1", "libre", expect.objectContaining(RULES)]);
    expect(calls.filter(([name]) => name === "agregarArbitro").map(([, args]) => args)).toEqual([["t1", { nombre: "Beto Paz" }]]);
    expect(calls.filter(([name]) => name === "eliminarArbitro").map(([, args]) => args)).toEqual([["w3"]]);
  });
});

describe("removing a referee in the edit wizard", () => {
  const initial = { id: "t1", categorias: [{ id: "libre", nombre: "Libre" }], arbitros: [{ id: "w1", name: "Ana Ruiz" }, { id: "w3", name: "Quitado" }] };
  const input = { data, structures: { libre: structure }, teams: {} };

  it("refuses to delete a referee assigned to a match and deletes nothing", async () => {
    const { store, calls } = fakeStore([{ arbitroId: "w3" }]);
    await expect(updateTournament(store, initial, input)).rejects.toThrow(/Quitado/);
    expect(calls.filter(([name]) => name === "eliminarArbitro")).toEqual([]);
  });

  it("refuses before changing anything else when one of several removed referees is assigned", async () => {
    const { store, calls } = fakeStore([{ arbitroId: "w4" }]);
    const both = { ...initial, arbitros: [...initial.arbitros, { id: "w4", name: "Asignado" }] };
    await expect(updateTournament(store, both, input)).rejects.toThrow(/Asignado/);
    expect(calls.filter(([name]) => name === "eliminarArbitro")).toEqual([]);
  });

  it("still deletes a removed referee that no match uses", async () => {
    const { store, calls } = fakeStore([{ arbitroId: "w1" }, { arbitroId: null }]);
    await updateTournament(store, initial, input);
    expect(calls.filter(([name]) => name === "eliminarArbitro").map(([, args]) => args)).toEqual([["w3"]]);
  });
});

describe("format rules survive create then reopen", () => {
  beforeEach(() => {
    useTorneosStore.setState({ categorias: [], arbitros: [] });
    vi.clearAllMocks();
  });

  it("persists the chosen rules through the store and reads them back into the wizard", async () => {
    const payload = buildCategoryPayload(data.categorias[0], structure, data.formato);
    await useTorneosStore.getState().agregarCategorias("t1", [{ id: "libre", ...payload }]);

    expect(svc.saveCategorias).toHaveBeenCalledWith("t1", [expect.objectContaining(RULES)]);

    const stored = useTorneosStore.getState().categorias.filter((category: { torneoId: string }) => category.torneoId === "t1");
    const reopened = stateFromInitialData({ id: "t1", categorias: stored }, createInitialState());
    expect(reopened.structures.libre).toMatchObject(RULES);
    expect(buildCategoryPayload(reopened.data.categorias[0], reopened.structures.libre, "grupos_playoffs")).toMatchObject(RULES);
    expect(mapInitialData({ categorias: stored }).structures.libre).toMatchObject(RULES);
  });
});
