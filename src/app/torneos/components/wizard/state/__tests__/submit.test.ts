import { describe, expect, it } from "vitest";
import { createInitialState, stateFromInitialData } from "../initial";
import { evaluateAdvance } from "../advance";
import { wizardReducer } from "../reducer";
import { buildSchedulingConfig, createTournament, publishTournament, submitAtCalendar, unpublishTournament, updateTournament, type TorneosStorePort } from "../submit";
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
    crearTorneo: async (data: WizardData) => { calls.push(["crearTorneo", data]); return { id: "torneo-1", slug: "copa-1", nombre: data.nombre }; },
    agregarSede: async (id, sede) => { calls.push(["agregarSede", [id, sede]]); },
    agregarArbitro: async (id, referee) => { calls.push(["agregarArbitro", [id, referee]]); },
    agregarCategorias: async (id, categories) => { calls.push(["agregarCategorias", [id, categories]]); },
    agregarMuchosEquipos: async (id, teams) => { calls.push(["agregarMuchosEquipos", [id, teams]]); },
    actualizarTorneo: async (id, data) => { calls.push(["actualizarTorneo", [id, data]]); },
    actualizarSchedulingConfig: async (id, config) => { calls.push(["actualizarSchedulingConfig", [id, config]]); },
    publicarTorneo: async id => { calls.push(["publicarTorneo", id]); },
    eliminarCategoria: async (torneoId, id) => { calls.push(["eliminarCategoria", [torneoId, id]]); },
    actualizarCategoria: async (torneoId, id, payload) => { calls.push(["actualizarCategoria", [torneoId, id, payload]]); },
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

    expect(id).toEqual({ id: "torneo-1", slug: "copa-1", nombre: "Copa" });
    expect(calls).toContainEqual(["actualizarSchedulingConfig", ["torneo-1", { diasDisponibles: [6, 0], horaInicio: "08:00", horaFin: "18:00", duracionMin: 60, margenMin: 10, horariosPorDia: [{ dia: 6, inicio: "08:00", fin: "18:00" }, { dia: 0, inicio: "08:00", fin: "18:00" }] }]]);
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

    expect(calls).toContainEqual(["eliminarCategoria", ["torneo-1", 8]]);
    expect(calls).toContainEqual(["actualizarCategoria", ["torneo-1", 7, expect.objectContaining({ nombre: "Sub-9", format: "liga" })]]);
    expect(calls).toContainEqual(["agregarCategorias", ["torneo-1", [expect.objectContaining({ id: 9, nombre: "Sub-11", format: "eliminacion" })]]]);
    expect(calls).toContainEqual(["eliminarEquipo", "stored-delete"]);
    expect(calls).toContainEqual(["actualizarEquipo", ["stored-update", { nombre: "Actualizado", delegado: "D", grupo: "Sub-9", estado: "activo" }]]);
    expect(calls).toContainEqual(["agregarEquipo", ["torneo-1", { nombre: "Nuevo", delegado: "N", grupo: "Sub-11", jugadores: [], estado: "activo" }]]);
  });

  it("keeps the generated group letter of a team that stays in its category and renames the group of one that moves", async () => {
    const { store, calls } = fakeStore();
    await updateTournament(store, {
      id: "torneo-1",
      categorias: [{ id: 7, nombre: "Sub-9" }, { id: 9, nombre: "Sub-11" }],
      equipos: [{ id: "stays", nombre: "Lobos", grupo: "A" }, { id: "moves", nombre: "Osos", grupo: "B" }],
      partidos: [{ categoriaId: 7, equipoLocalId: "stays", equipoVisitaId: "x" }, { categoriaId: 9, equipoLocalId: "moves", equipoVisitaId: "y" }],
    }, {
      data: dataWith([{ id: 7, nombre: "Sub-9" }, { id: 9, nombre: "Sub-11" }]),
      structures: { "7": { format: "liga" }, "9": { format: "liga" } },
      teams: {
        "7": [{ id: "stays", name: "Lobos", delegate: "D" }, { id: "moves", name: "Osos", delegate: "D" }],
        "9": [],
      },
    });

    expect(calls).toContainEqual(["actualizarEquipo", ["stays", { nombre: "Lobos", delegado: "D", estado: "activo" }]]);
    expect(calls).toContainEqual(["actualizarEquipo", ["moves", { nombre: "Osos", delegado: "D", grupo: "Sub-9", estado: "activo" }]]);
  });
  it("writes the new category name into the group of teams whose group still held the old category name", async () => {
    const { store, calls } = fakeStore();
    const stored = {
      id: "torneo-1",
      categorias: [{ id: 7, nombre: "Sub-9" }, { id: 9, nombre: "Sub-11" }],
      equipos: [
        { id: "t1", nombre: "Lobos", grupo: "Sub-9" },
        { id: "t2", nombre: "Osos", grupo: "Sub-11" },
        { id: "t3", nombre: "Pumas", grupo: "Sub-11" },
      ],
    };
    const renamed = [{ id: 7, nombre: "Sub-9" }, { id: 9, nombre: "Sub-12" }];
    await updateTournament(store, stored, {
      data: dataWith(renamed),
      structures: { "7": { format: "liga" }, "9": { format: "liga" } },
      teams: {
        "7": [{ id: "t1", name: "Lobos", delegate: "D" }],
        "9": [{ id: "t2", name: "Osos", delegate: "D" }, { id: "t3", name: "Pumas", delegate: "D" }],
      },
    });

    const written = new Map(calls
      .filter(([name]) => name === "actualizarEquipo")
      .map(([, args]) => args as [string, { grupo?: string }])
      .map(([id, payload]) => [id, payload.grupo]));
    const reopened = stateFromInitialData({
      ...stored,
      categorias: renamed,
      equipos: stored.equipos.map(team => ({ ...team, grupo: written.has(team.id) ? written.get(team.id) : team.grupo })),
    }, createInitialState());

    expect(written.get("t2")).toBe("Sub-12");
    expect(written.get("t3")).toBe("Sub-12");
    expect(reopened.teams["9"].map(team => team.name)).toEqual(["Osos", "Pumas"]);
  });
  it("creates at calendar and moves the completed state to done", async () => {
    const { store } = fakeStore();
    const state = createInitialState();
    state.step = "calendar";
    state.data = { ...state.data, nombre: "Copa", fechaInicio: "2027-01-01", fechaFin: "2027-02-01" };
    expect(evaluateAdvance(state).status).toBe("submit");
    const result = await submitAtCalendar(store, { data: dataWith([]), structures: {}, teams: {} }, null);
    expect(result.type).toBe("created");
    if (result.type !== "created") throw new Error("Expected a created tournament");
    const completed = wizardReducer(state, { type: "createCompleted", created: result.created });
    expect(completed.step).toBe("done");
    expect(completed.created).toEqual({ id: "torneo-1", slug: "copa-1", nombre: "Copa" });
  });

  it("updates existing tournaments before calling onFinish", async () => {
    const { store, calls } = fakeStore();
    const result = await submitAtCalendar(
      store,
      { data: dataWith([]), structures: {}, teams: {} },
      { id: "torneo-1" },
      () => calls.push(["onFinish", null]),
    );
    expect(result).toEqual({ type: "updated" });
    expect(calls.findIndex(([name]) => name === "onFinish")).toBeGreaterThan(calls.findIndex(([name]) => name === "actualizarTorneo"));
  });

  it("stores the scheduling config when an existing tournament is updated", async () => {
    const { store, calls } = fakeStore();
    const data = dataWith([]);
    data.horarios = [{ dia: "Lunes", activo: true, inicio: "13:00", fin: "14:00" }];
    await updateTournament(store, { id: "torneo-1" }, { data, structures: {}, teams: {} });
    expect(calls).toContainEqual(["actualizarSchedulingConfig", ["torneo-1", expect.objectContaining({ horariosPorDia: [{ dia: 1, inicio: "13:00", fin: "14:00" }] })]]);
  });

  it("maps active scheduling days, per-day hours, earliest start, latest end, duration, and margin", () => {
    const data = dataWith([]);
    data.horarios = [
      { dia: "Martes", activo: true, inicio: "12:00", fin: "15:00" },
      { dia: "Sábado", activo: true, inicio: "08:00", fin: "20:30" },
      { dia: "Lunes", activo: false, inicio: "06:00", fin: "22:00" },
    ];
    data.duracionPartido = 75;
    expect(buildSchedulingConfig(data)).toEqual({
      diasDisponibles: [2, 6],
      horaInicio: "08:00",
      horaFin: "20:30",
      duracionMin: 75,
      margenMin: 10,
      horariosPorDia: [{ dia: 2, inicio: "12:00", fin: "15:00" }, { dia: 6, inicio: "08:00", fin: "20:30" }],
    });
  });

  it("uses store scheduling time defaults and no days when none are active", () => {
    const data = dataWith([]);
    data.horarios = data.horarios.map(day => ({ ...day, activo: false }));
    expect(buildSchedulingConfig(data)).toEqual({
      diasDisponibles: [],
      horaInicio: "10:00",
      horaFin: "22:00",
      duracionMin: 60,
      margenMin: 10,
      horariosPorDia: [],
    });
  });

  it("publishes and returns a tournament to draft", async () => {
    const { store, calls } = fakeStore();
    await publishTournament(store, "torneo-1");
    await unpublishTournament(store, "torneo-1");
    expect(calls).toContainEqual(["publicarTorneo", "torneo-1"]);
    expect(calls).toContainEqual(["actualizarTorneo", ["torneo-1", { publicado: false, estado: "borrador" }]]);
  });

});
