import { describe, expect, it } from "vitest";
import { createInitialState } from "../initial";
import { createTournament, type TorneosStorePort } from "../submit";
import type { CategoryStructure, TeamMap, WizardData } from "../types";

/**
 * Configuración de referencia del piloto (README de Torneos, T005): 8 equipos, 2 grupos,
 * una vuelta, semifinal y final. Fija exactamente lo que el asistente envía al store, para que
 * rediseñar los pasos no cambie lo que se persiste sin que una prueba lo marque.
 */
const PILOT_DATA: WizardData = {
  ...createInitialState().data,
  nombre: "Copa Piloto",
  deporte: "Fútbol",
  temporada: "2027",
  fechaInicio: "2027-03-06",
  fechaFin: "2027-05-30",
  organizador: "Liga Piloto",
  sedePrincipal: "Estadio Norte",
  formato: "grupos_playoffs",
  categorias: [{ id: "libre", nombre: "Libre", teams: 8 }],
  arbitros: [{ id: "a1", name: "Ana Ruiz" }],
};

const PILOT_STRUCTURES: Record<string, CategoryStructure> = {
  libre: { format: "grupos_playoffs", status: "configured", groupsCount: 2, groupLegs: 1, qualifyPerGroup: 2, playoffLegs: 1, finalLegs: 1 },
};

const PILOT_TEAMS: TeamMap = {
  libre: Array.from({ length: 8 }, (_, index) => ({ id: index + 1, name: `Equipo ${index + 1}`, delegate: `Delegado ${index + 1}` })),
};

function recordingStore() {
  const calls: [string, unknown][] = [];
  const record = (name: string) => async (...args: unknown[]) => { calls.push([name, args]); };
  const store = {
    crearTorneo: async (data: WizardData) => { calls.push(["crearTorneo", [data]]); return { id: "torneo-piloto", slug: "copa-piloto-abcd", nombre: data.nombre }; },
    agregarSede: record("agregarSede"),
    agregarArbitro: record("agregarArbitro"),
    agregarCategorias: record("agregarCategorias"),
    agregarMuchosEquipos: record("agregarMuchosEquipos"),
    actualizarTorneo: record("actualizarTorneo"),
    actualizarSchedulingConfig: record("actualizarSchedulingConfig"),
    partidos: [],
  } as unknown as TorneosStorePort;
  return { store, calls };
}

describe("pilot configuration payload", () => {
  it("sends the same store calls for tournament, venue, category and teams", async () => {
    const { store, calls } = recordingStore();
    const created = await createTournament(store, { data: PILOT_DATA, structures: PILOT_STRUCTURES, teams: PILOT_TEAMS });
    expect(created).toEqual({ id: "torneo-piloto", slug: "copa-piloto-abcd", nombre: "Copa Piloto" });
    expect(calls).toMatchSnapshot();
  });
});
