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

const match = (id, local, visita, orden = 1) => ({ id, ronda: 1, orden, equipoLocalId: local, equipoVisitaId: visita });
const venues = (n) => Array.from({ length: n }, (_, i) => ({ id: `s${i + 1}`, nombre: `Cancha ${i + 1}` }));
const referees = (n) => Array.from({ length: n }, (_, i) => ({ id: `r${i + 1}`, nombre: `Árbitro ${i + 1}` }));
const saturday = { diasDisponibles: [6], horaInicio: "10:00", horaFin: "14:00", duracionMin: 60, descansoDias: 0, maxPartidosDia: 10 };
const scheduleSaturday = ({ matches, sedes = [], arbitros = [], config = {} }) =>
  autoSchedule({
    partidos: matches,
    sedes,
    arbitros,
    torneo: { fechaInicio: "2027-03-06", fechaFin: "2027-03-06", schedulingConfig: { ...saturday, ...config } },
  });

const assertNoDoubleBooking = (patches, matches) => {
  const teamsOf = Object.fromEntries(matches.map((m) => [m.id, [m.equipoLocalId, m.equipoVisitaId]]));
  const seen = new Set();
  for (const patch of patches) {
    const resources = [...teamsOf[patch.id], patch.arbitroId && `ref:${patch.arbitroId}`, patch.sedeId && `venue:${patch.sedeId}`].filter(Boolean);
    for (const resource of resources) {
      const key = `${patch.fechaHora}|${resource}`;
      expect(seen.has(key), `${resource} is booked twice at ${patch.fechaHora}`).toBe(false);
      seen.add(key);
    }
  }
};

describe("autoSchedule resource booking", () => {
  it("rotates referees so two simultaneous matches never share one", () => {
    const matches = [match("m1", "a", "b", 1), match("m2", "c", "d", 2)];
    const patches = scheduleSaturday({ matches, sedes: venues(2), arbitros: referees(2) });
    expect(patches).toHaveLength(2);
    expect(patches[0].fechaHora).toBe(patches[1].fechaHora);
    expect(new Set(patches.map((patch) => patch.arbitroId)).size).toBe(2);
  });

  it("tries later slots when the first one has no free referee", () => {
    const matches = [match("m1", "a", "b", 1), match("m2", "c", "d", 2), match("m3", "e", "f", 3), match("m4", "g", "h", 4)];
    const patches = scheduleSaturday({ matches, sedes: venues(2), arbitros: referees(1) });
    expect(patches.map((patch) => patch.id).sort()).toEqual(["m1", "m2", "m3", "m4"]);
    assertNoDoubleBooking(patches, matches);
  });

  it("moves to the next day when the only venue reached its daily cap", () => {
    const matches = [match("m1", "a", "b", 1), match("m2", "c", "d", 2)];
    const patches = autoSchedule({
      partidos: matches,
      sedes: venues(1),
      arbitros: referees(2),
      torneo: {
        fechaInicio: "2027-03-06",
        fechaFin: "2027-03-07",
        schedulingConfig: { ...saturday, diasDisponibles: [6, 0], maxPartidosCanchaDia: 1 },
      },
    });
    expect(patches.map((patch) => patch.id)).toEqual(["m1", "m2"]);
    expect(new Set(patches.map((patch) => patch.fechaHora.slice(0, 10))).size).toBe(2);
    assertNoDoubleBooking(patches, matches);
  });

  it("never starts two matches of the same team at the same kickoff", () => {
    const matches = [match("m1", "a", "b", 1), match("m2", "a", "c", 2), match("m3", "b", "c", 3)];
    const patches = scheduleSaturday({ matches, sedes: venues(3), arbitros: referees(3) });
    expect(patches).toHaveLength(3);
    assertNoDoubleBooking(patches, matches);
  });

  it("leaves a match unscheduled when no slot is free for it", () => {
    const matches = [match("m1", "a", "b", 1), match("m2", "c", "d", 2), match("m3", "e", "f", 3)];
    const patches = scheduleSaturday({ matches, sedes: venues(1), arbitros: referees(1), config: { horaFin: "12:00" } });
    expect(patches.map((patch) => patch.id)).toEqual(["m1", "m2"]);
    assertNoDoubleBooking(patches, matches);
  });

  it("keeps enforcing rest days between matches of a team", () => {
    const matches = [match("m1", "a", "b", 1), match("m2", "a", "c", 2)];
    const patches = autoSchedule({
      partidos: matches,
      sedes: venues(1),
      arbitros: referees(1),
      torneo: { fechaInicio: "2027-03-06", fechaFin: "2027-03-08", schedulingConfig: { ...saturday, diasDisponibles: [6, 0], descansoDias: 2 } },
    });
    expect(patches.map((patch) => patch.id)).toEqual(["m1"]);
  });
});

describe("autoSchedule per-day hours", () => {
  const sixMatches = Array.from({ length: 6 }, (_, i) => match(`m${i + 1}`, `a${i}`, `b${i}`, i + 1));
  const weekend = {
    diasDisponibles: [6, 0],
    horaInicio: "09:00",
    horaFin: "20:00",
    duracionMin: 60,
    descansoDias: 0,
    maxPartidosDia: 10,
  };
  const run = (config) =>
    autoSchedule({
      partidos: sixMatches,
      sedes: [],
      arbitros: [],
      torneo: { fechaInicio: "2027-03-06", fechaFin: "2027-03-07", schedulingConfig: { ...weekend, ...config } },
    });
  const kickoffs = (patches) =>
    patches.map((patch) => {
      const date = new Date(patch.fechaHora);
      return [date.getDay(), date.getHours(), date.getMinutes()];
    });

  it("starts Saturday at its own hour while Sunday keeps its own", () => {
    const patches = run({
      horariosPorDia: [
        { dia: 6, inicio: "17:00", fin: "20:00" },
        { dia: 0, inicio: "09:00", fin: "12:00" },
      ],
    });

    expect(kickoffs(patches)).toEqual([[6, 17, 0], [6, 18, 0], [6, 19, 0], [0, 9, 0], [0, 10, 0], [0, 11, 0]]);
  });

  it("does not schedule on a weekday missing from the per-day schedule", () => {
    const patches = run({ horariosPorDia: [{ dia: 6, inicio: "17:00", fin: "19:00" }] });

    expect(kickoffs(patches)).toEqual([[6, 17, 0], [6, 18, 0]]);
  });

  it("falls back to the global hours for a configuration saved without per-day hours", () => {
    const patches = run({ horaFin: "11:00" });

    expect(kickoffs(patches)).toEqual([[6, 9, 0], [6, 10, 0], [0, 9, 0], [0, 10, 0]]);
  });

  it("spaces kickoffs by the match duration plus the margin between matches", () => {
    const patches = run({ margenMin: 10, horariosPorDia: [{ dia: 6, inicio: "17:00", fin: "20:00" }] });

    expect(kickoffs(patches)).toEqual([[6, 17, 0], [6, 18, 10]]);
  });

  it("rejects a per-day window that ends before it starts", () => {
    expect(() => run({ horariosPorDia: [{ dia: 6, inicio: "20:00", fin: "17:00" }] })).toThrow(/hora/i);
  });
});

describe("autoSchedule tournament dates", () => {
  const scheduleWith = (fechaInicio, fechaFin) =>
    autoSchedule({
      partidos,
      sedes: [],
      arbitros: [],
      torneo: { ...torneo({}), fechaInicio, fechaFin },
    });

  it("schedules the same matches from timestamp dates as from date-only dates", () => {
    const fromDateOnly = scheduleWith("2027-03-06", "2027-03-07");
    const fromTimestamps = scheduleWith("2027-03-06T00:00:00+00:00", "2027-03-07T00:00:00+00:00");

    expect(fromDateOnly).toHaveLength(2);
    expect(fromTimestamps).toEqual(fromDateOnly);
  });

  it("rejects a start date after the end date with the date range message", () => {
    expect(() => scheduleWith("2027-03-08", "2027-03-06")).toThrow("La fecha de fin debe ser posterior a la fecha de inicio.");
  });

  it("rejects an impossible calendar date", () => {
    expect(() => scheduleWith("2027-03-01", "2027-02-30")).toThrow("Las fechas no son válidas.");
  });

  it("falls back to today and a year when the tournament has no dates", () => {
    expect(scheduleWith(null, null)).toHaveLength(2);
    expect(scheduleWith("", "")).toHaveLength(2);
  });
});
