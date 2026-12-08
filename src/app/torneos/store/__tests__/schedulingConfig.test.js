import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../services/torneosService", () => ({
  saveTorneo: vi.fn(async () => ({ ok: true })),
  saveSedes: vi.fn(async () => ({ ok: true })),
  saveArbitros: vi.fn(async () => ({ ok: true })),
  saveCategorias: vi.fn(async () => ({ ok: true })),
  saveEquipos: vi.fn(async () => ({ ok: true })),
  deleteArbitroRemote: vi.fn(async () => ({ ok: true })),
  deleteEquipoRemote: vi.fn(async () => ({ ok: true })),
}));
vi.mock("../../../../shared/ui/Toast", () => ({ showToast: vi.fn() }));

const { saveTorneo } = await import("../../services/torneosService");
const { useTorneosStore } = await import("../useTorneosStore");
const { createInitialState, stateFromInitialData } = await import("../../components/wizard/state/initial");
const { createTournament, updateTournament } = await import("../../components/wizard/state/submit");

const days = (...rows) => rows.map(([dia, inicio, fin]) => ({ dia, activo: true, inicio, fin }));
const wizardData = (horarios) => ({ ...createInitialState().data, nombre: "Copa", formato: "todos_contra_todos", horarios });
const lastSavedConfig = () => saveTorneo.mock.calls.at(-1)[0].schedulingConfig;

describe("the per-day schedule chosen in the wizard", () => {
  beforeEach(() => {
    saveTorneo.mockClear();
    useTorneosStore.setState({ torneos: [], equipos: [], partidos: [], sedes: [], arbitros: [], categorias: [] });
  });

  it("is stored on a newly created tournament and sent to the database", async () => {
    const data = wizardData(days(["Sábado", "17:00", "20:00"], ["Domingo", "09:00", "12:00"]));
    const created = await createTournament(useTorneosStore.getState(), { data, structures: {}, teams: {} });

    const expected = [{ dia: 6, inicio: "17:00", fin: "20:00" }, { dia: 0, inicio: "09:00", fin: "12:00" }];
    expect(useTorneosStore.getState().torneos.find((t) => t.id === created.id).schedulingConfig.horariosPorDia).toEqual(expected);
    expect(lastSavedConfig().horariosPorDia).toEqual(expected);
  });

  it("replaces the active config when an existing tournament is edited", async () => {
    useTorneosStore.setState({ torneos: [{ id: "t1", nombre: "Copa", horarios: [], schedulingConfig: null }] });
    const data = wizardData(days(["Lunes", "13:00", "14:00"]));

    await updateTournament(useTorneosStore.getState(), { id: "t1", categorias: [], equipos: [], arbitros: [] }, { data, structures: {}, teams: {} });

    const active = useTorneosStore.getState().torneos.find((t) => t.id === "t1").schedulingConfig;
    expect(active.horariosPorDia).toEqual([{ dia: 1, inicio: "13:00", fin: "14:00" }]);
    expect(active.diasDisponibles).toEqual([1]);
    expect(lastSavedConfig()).toEqual(active);
  });

  it("keeps the engine limits when an edit fills a config that was never stored", async () => {
    useTorneosStore.setState({ torneos: [{ id: "t1", nombre: "Copa", horarios: [], schedulingConfig: null }] });

    await updateTournament(useTorneosStore.getState(), { id: "t1", categorias: [], equipos: [], arbitros: [] }, { data: wizardData(days(["Lunes", "13:00", "14:00"])), structures: {}, teams: {} });

    expect(useTorneosStore.getState().torneos[0].schedulingConfig).toMatchObject({ descansoDias: 2, maxPartidosDia: 3 });
  });

  it("keeps the saved schedule when a tournament is reopened and only its name changes", async () => {
    const chosen = { ...wizardData(days(["Lunes", "13:00", "17:00"])), duracionPartido: 75, margenEntrePartidos: 0 };
    const created = await createTournament(useTorneosStore.getState(), { data: chosen, structures: {}, teams: {} });
    const stored = useTorneosStore.getState().torneos.find((t) => t.id === created.id);
    const savedConfig = lastSavedConfig();

    const initial = { ...stored, categorias: [], equipos: [], arbitros: [] };
    const reopened = stateFromInitialData(initial, createInitialState(initial));
    await updateTournament(useTorneosStore.getState(), initial, { data: { ...reopened.data, nombre: "Copa renombrada" }, structures: {}, teams: {} });

    expect(useTorneosStore.getState().torneos.find((t) => t.id === created.id).nombre).toBe("Copa renombrada");
    expect(lastSavedConfig()).toEqual(savedConfig);
    expect(lastSavedConfig()).toMatchObject({ diasDisponibles: [1], horaInicio: "13:00", horaFin: "17:00", duracionMin: 75, margenMin: 0 });
  });
});
