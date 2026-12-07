import { describe, expect, it } from "vitest";
import { createInitialState } from "../initial";
import { createTournament, updateTournament, type TorneosStorePort } from "../submit";
import type { WizardCategory, WizardData } from "../types";

const dataWith = (categorias: WizardCategory[], sedePrincipal = "") => ({
  ...createInitialState().data,
  nombre: "Copa",
  formato: "todos_contra_todos",
  sedePrincipal,
  categorias,
});

function fakeStore() {
  const calls: [string, unknown][] = [];
  const store: TorneosStorePort = {
    crearTorneo: async (data: WizardData) => { calls.push(["crearTorneo", data]); return { id: "torneo-1" }; },
    agregarSede: async (id, sede) => { calls.push(["agregarSede", [id, sede]]); },
    agregarCategorias: async (id, categories) => { calls.push(["agregarCategorias", [id, categories]]); },
    agregarMuchosEquipos: async (id, teams) => { calls.push(["agregarMuchosEquipos", [id, teams]]); },
    actualizarTorneo: async (id, data) => { calls.push(["actualizarTorneo", [id, data]]); },
    eliminarCategoria: async id => { calls.push(["eliminarCategoria", id]); },
    actualizarCategoria: async (id, payload) => { calls.push(["actualizarCategoria", [id, payload]]); },
    eliminarEquipo: async id => { calls.push(["eliminarEquipo", id]); },
    actualizarEquipo: async (id, payload) => { calls.push(["actualizarEquipo", [id, payload]]); },
    agregarEquipo: async (id, payload) => { calls.push(["agregarEquipo", [id, payload]]); },
    partidos: [],
  };
  return { store, calls };
}

const teamMap = { "7": [{ id: 1, name: "Lobos", delegate: "Ana" }] };

describe("tournament submit operations", () => {
  it("creates a tournament with category and team payloads and adds a venue only when set", async () => {
    const { store, calls } = fakeStore();
    const categorias = [{ id: 7, nombre: "Sub-9", teams: 1 }];
    const id = await createTournament(store, {
      data: dataWith(categorias, "Cancha central"),
      structures: { "7": { format: "grupos_playoffs", groupsCount: 2, groupLegs: 2, qualifyPerGroup: 1 } },
      teams: teamMap,
    });

    expect(id).toBe("torneo-1");
    expect(calls).toContainEqual(["agregarSede", ["torneo-1", { nombre: "Cancha central" }]]);
    expect(calls.find(([name]) => name === "agregarCategorias")).toEqual(["agregarCategorias", ["torneo-1", [{
      id: 7, nombre: "Sub-9", teams: 1, format: "grupos_playoffs", fases: "ida", vueltas: 1, grupos: 2,
      cpg: 1, faseFinal: "final", desempate: "goal_diff", groupsCount: 2, groupLegs: 2, qualifyPerGroup: 1,
      playoffLegs: undefined, finalLegs: undefined,
    }]]]);
    expect(calls.find(([name]) => name === "agregarMuchosEquipos")).toEqual(["agregarMuchosEquipos", ["torneo-1", [{ nombre: "Lobos", delegado: "Ana", grupo: "Sub-9", jugadores: [] }]]]);
  });

  it("does not create a venue when no venue was selected", async () => {
    const { store, calls } = fakeStore();
    await createTournament(store, { data: dataWith([], ""), structures: {}, teams: {} });

    expect(calls.some(([name]) => name === "agregarSede")).toBe(false);
    expect(calls.some(([name]) => name === "agregarMuchosEquipos")).toBe(false);
  });

  it("updates and removes existing categories and teams while adding new ones under the right group name", async () => {
    const { store, calls } = fakeStore();
    await updateTournament(store, {
      id: "torneo-1",
      categorias: [{ id: 7, nombre: "Sub-9" }, { id: 8, nombre: "Retirada" }],
      equipos: [{ id: "stored-delete", nombre: "Antiguo", grupo: "Sub-9" }, { id: "stored-update", nombre: "Viejo", grupo: "Sub-9" }],
    }, {
      data: dataWith([{ id: 7, nombre: "Sub-9" }, { id: 9, nombre: "Sub-11" }]),
      structures: { "7": { format: "liga", groupsCount: 2 }, "9": { format: "eliminacion" } },
      teams: {
        "7": [{ id: "stored-update", name: "Actualizado", delegate: "D" }],
        "9": [{ id: 12, name: "Nuevo", delegate: "N" }],
      },
    });

    expect(calls).toContainEqual(["eliminarCategoria", 8]);
    expect(calls).toContainEqual(["actualizarCategoria", [7, expect.objectContaining({ nombre: "Sub-9", format: "liga" })]]);
    expect(calls).toContainEqual(["agregarCategorias", ["torneo-1", [expect.objectContaining({ id: 9, nombre: "Sub-11", format: "eliminacion" })]]]);
    expect(calls).toContainEqual(["eliminarEquipo", "stored-delete"]);
    expect(calls).toContainEqual(["actualizarEquipo", ["stored-update", { nombre: "Actualizado", delegado: "D", grupo: "Sub-9", estado: "activo" }]]);
    expect(calls).toContainEqual(["agregarEquipo", ["torneo-1", { nombre: "Nuevo", delegado: "N", grupo: "Sub-11", jugadores: [], estado: "activo" }]]);
  });
});
