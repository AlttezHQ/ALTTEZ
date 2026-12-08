import { describe, expect, it } from "vitest";
import { autoSchedule } from "../schedulingEngine";

const partidos = [
  { id: "m1", ronda: 1, orden: 1, equipoLocalId: "a", equipoVisitaId: "b" },
  { id: "m2", ronda: 1, orden: 2, equipoLocalId: "c", equipoVisitaId: "d" },
];
const torneo = (config) => ({
  fechaInicio: "2027-03-06",
  fechaFin: "2027-03-07",
  schedulingConfig: {
    diasDisponibles: [6, 0],
    horaInicio: "10:00",
    horaFin: "22:00",
    duracionMin: 90,
    descansoDias: 2,
    maxPartidosDia: 3,
    ...config,
  },
});
const run = (config) => autoSchedule({ partidos, sedes: [], arbitros: [], torneo: torneo(config) });

describe("autoSchedule config validation", () => {
  it.each([-30, 0, 1.5, Number.NaN, undefined])("rejects a match duration of %s without looping", (duracionMin) => {
    expect(() => run({ duracionMin })).toThrow(/duración/i);
  });

  it.each([["10:00", "10:00"], ["22:00", "10:00"], [undefined, "22:00"]])("rejects the time window %s to %s", (horaInicio, horaFin) => {
    expect(() => run({ horaInicio, horaFin })).toThrow(/hora/i);
  });

  it("still schedules a valid configuration", () => {
    const patches = run({});
    expect(patches.map((patch) => patch.id)).toEqual(["m1", "m2"]);
    expect(patches).toHaveLength(2);
  });
});
