import { describe, expect, it } from "vitest";
import { evaluateAdvance } from "../advance";
import { autoSchedule } from "../../../../utils/schedulingEngine";
import { buildSchedulingConfig } from "../submit";
import { createInitialState, mapInitialData, stateFromDraft, stateFromInitialData, stateWithoutDraft } from "../initial";

const initial = {
  categorias: [{ id: 9, nombre: "Sub-9", format: "grupos_playoffs", groupsCount: 3, groupLegs: 2, qualifyPerGroup: 1 }, { id: 11, nombre: "Sub-11", format: "eliminacion" }],
  equipos: [
    { id: "team-9", nombre: "Lobos", grupo: "Sub-9", delegado: "Ana", escudo: "wolf.png", jugadores: [{ id: 1 }] },
    { id: "team-11", nombre: "Pumas", grupo: "Sub-11" },
  ],
};

describe("wizard initial state", () => {
  it("creates General for new tournaments but not when editing", () => {
    expect(createInitialState().data.categorias).toEqual([{ id: "general", nombre: "General", teams: 0 }]);
    expect(createInitialState({ ...initial, id: "torneo-existente" }).data.categorias).toHaveLength(2);
    expect(createInitialState({ id: "torneo-existente", categorias: [] }).data.categorias).toEqual([]);
  });

  it("maps tournament categories, structures, and teams by category ID", () => {
    const mapped = mapInitialData(initial);
    expect(mapped.structures["9"]).toMatchObject({ format: "grupos_playoffs", groupsCount: 3, groupLegs: 2, qualifyPerGroup: 1 });
    expect(mapped.teams["9"]).toEqual([{ id: "team-9", name: "Lobos", delegate: "Ana", logo: "wolf.png", color: null, players: 1, jugadores: [{ id: 1 }], estado: "activo" }]);
    expect(mapped.teams["11"][0]).toMatchObject({ id: "team-11", name: "Pumas", players: 0, estado: "activo" });
  });

  it("keeps each team in its category after group generation replaced its group name with a group letter", () => {
    const grouped = {
      categorias: initial.categorias,
      equipos: [
        { id: "a1", nombre: "Lobos", grupo: "A" },
        { id: "b1", nombre: "Osos", grupo: "B" },
        { id: "a2", nombre: "Pumas", grupo: "A" },
        { id: "b2", nombre: "Zorros", grupo: "B" },
      ],
      partidos: [
        { categoriaId: 9, equipoLocalId: "a1", equipoVisitaId: "b1" },
        { categoriaId: 11, equipoLocalId: "a2", equipoVisitaId: "b2" },
      ],
    };

    const result = stateFromInitialData(grouped, createInitialState());

    expect(result.teams["9"].map(team => team.name)).toEqual(["Lobos", "Osos"]);
    expect(result.teams["11"].map(team => team.name)).toEqual(["Pumas", "Zorros"]);
    expect(evaluateAdvance({ ...result, step: "teams" }).status).not.toBe("blocked");
  });

  it("builds edit state with mapped teams and the first active category", () => {
    const result = stateFromInitialData({ ...initial, nombre: "Torneo" }, createInitialState());
    expect(result.data.nombre).toBe("Torneo");
    expect(result.teams["9"].map(team => team.name)).toEqual(["Lobos"]);
    expect(result.catId).toBe(9);
    expect(result.collapsedCats).toEqual({ "9": false, "11": true });
    expect(result.isLoaded).toBe(true);
  });

  it("loads draft data, id step, sorted categories, and saved active category", () => {
    const current = createInitialState();
    const result = stateFromDraft({
      step: "format",
      data: { ...current.data, categorias: [{ id: "11", nombre: "Sub-11" }, { id: "9", nombre: "Sub-9" }] },
      structures: { "9": { format: "liga" } },
      teams: { "9": [{ id: "t1", name: "Lobos" }] },
    }, current);
    expect(result.step).toBe("format");
    expect(result.data.categorias.map(category => category.nombre)).toEqual(["Sub-9", "Sub-11"]);
    expect(result.catId).toBe("11");
    expect(result.collapsedCats).toEqual({ "11": false, "9": true });
    expect(result.isLoaded).toBe(true);
  });

  it("marks no-draft state loaded and activates its first category", () => {
    const result = stateWithoutDraft(createInitialState({ categorias: [{ id: "a", nombre: "A" }, { id: "b", nombre: "B" }] }));
    expect(result.catId).toBe("a");
    expect(result.collapsedCats).toEqual({ a: false, b: true });
    expect(result.isLoaded).toBe(true);
  });

  it("restores the default weekly schedule when a draft or a tournament has none", () => {
    const current = createInitialState();
    const fromDraft = stateFromDraft({ step: "schedule", data: { ...current.data, horarios: [] } }, current);
    expect(fromDraft.data.horarios).toHaveLength(7);
    expect(fromDraft.data.horarios.filter(day => day.activo).map(day => day.dia)).toEqual(["Sábado", "Domingo"]);

    const fromTournament = stateFromInitialData({ id: "t1", nombre: "Copa", horarios: [] }, createInitialState());
    expect(fromTournament.data.horarios).toHaveLength(7);
  });
});

describe("the saved schedulingConfig owns the schedule of a reopened tournament", () => {
  const week = (...active: [string, string, string][]) =>
    ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"].map(dia => {
      const found = active.find(([name]) => name === dia);
      return { dia, activo: Boolean(found), inicio: found?.[1] ?? "08:00", fin: found?.[2] ?? "18:00" };
    });
  const chosen = () => ({
    ...createInitialState().data,
    horarios: week(["Lunes", "13:00", "17:00"], ["Sábado", "09:30", "12:00"]),
    duracionPartido: 75,
    margenEntrePartidos: 0,
  });
  const reopen = (initial: Parameters<typeof stateFromInitialData>[0]) => stateFromInitialData(initial, createInitialState(initial)).data;

  it("rebuilds the same config from a tournament that only stores that config", () => {
    const config = buildSchedulingConfig(chosen());
    const data = reopen({ id: "t1", schedulingConfig: config });
    expect(data.duracionPartido).toBe(75);
    expect(data.margenEntrePartidos).toBe(0);
    expect(data.horarios.filter(day => day.activo).map(day => day.dia)).toEqual(["Lunes", "Sábado"]);
    expect(buildSchedulingConfig(data)).toEqual(config);
  });

  it("already shows the saved config in the initial wizard state", () => {
    const config = buildSchedulingConfig(chosen());
    const { data } = createInitialState({ id: "t1", schedulingConfig: config });
    expect(buildSchedulingConfig(data)).toEqual(config);
  });

  it("uses the config over stale separate fields", () => {
    const config = buildSchedulingConfig(chosen());
    const data = reopen({ id: "t1", schedulingConfig: config, horarios: week(["Domingo", "08:00", "10:00"]), duracionPartido: 90, margenEntrePartidos: 20 });
    expect(buildSchedulingConfig(data)).toEqual(config);
  });

  it("keeps the stored rows, duration and margin of a tournament saved before schedulingConfig carried the weekly schedule", () => {
    const horarios = week(["Viernes", "18:00", "21:00"]);
    const data = reopen({
      id: "t1",
      horarios,
      duracionPartido: 45,
      margenEntrePartidos: 0,
      schedulingConfig: { diasDisponibles: [6, 0], horaInicio: "10:00", horaFin: "22:00", duracionMin: 90 },
    });
    expect(data.horarios).toEqual(horarios);
    expect(data.duracionPartido).toBe(45);
    expect(data.margenEntrePartidos).toBe(0);
  });
});


describe("a tournament created before schedulingConfig existed keeps the schedule the scheduler was using", () => {
  const legacy = { id: "t1", nombre: "Copa", schedulingConfig: null, horarios: [], fechaInicio: "2027-03-06", fechaFin: "2027-03-21" };
  const hydrated = [
    ["createInitialState", () => createInitialState(legacy).data],
    ["stateFromInitialData", () => stateFromInitialData(legacy, createInitialState(legacy)).data],
  ] as const;

  it.each(hydrated)("shows the built-in scheduler defaults through %s", (_, build) => {
    const data = build();
    expect(data.duracionPartido).toBe(90);
    expect(data.margenEntrePartidos).toBe(0);
    expect(data.horarios.filter(day => day.activo)).toEqual([
      { dia: "Sábado", activo: true, inicio: "10:00", fin: "22:00" },
      { dia: "Domingo", activo: true, inicio: "10:00", fin: "22:00" },
    ]);
  });

  it("schedules at the same instants after a plain save as before it", () => {
    const partidos = Array.from({ length: 12 }, (_, index) => ({ id: `m${index}`, ronda: 1, orden: index, equipoLocalId: `a${index}`, equipoVisitaId: `b${index}` }));
    const run = (schedulingConfig: object | null) =>
      autoSchedule({ partidos, sedes: [], arbitros: [], torneo: { fechaInicio: legacy.fechaInicio, fechaFin: legacy.fechaFin, schedulingConfig } }).map(patch => patch.fechaHora);

    const saved = { descansoDias: 2, maxPartidosDia: 3, ...buildSchedulingConfig(hydrated[1][1]()) };
    expect(run(saved)).toEqual(run(null));
  });

  it("still starts a new tournament from the wizard defaults", () => {
    const { data } = createInitialState();
    expect(data.duracionPartido).toBe(60);
    expect(data.margenEntrePartidos).toBe(10);
    expect(data.horarios.filter(day => day.activo)).toEqual([
      { dia: "Sábado", activo: true, inicio: "08:00", fin: "18:00" },
      { dia: "Domingo", activo: true, inicio: "08:00", fin: "18:00" },
    ]);
  });
});
