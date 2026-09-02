import { describe, expect, it } from "vitest";
import {
  selectTournamentOperations,
  type TournamentOperations,
  type TournamentOperationsState,
} from "../selectTournamentOperations";

const NOW = new Date("2026-09-02T15:00:00.000Z");

function makeState(): TournamentOperationsState {
  return {
    torneos: [
      { id: "t1", nombre: "Copa ALTTEZ", publicado: false },
      { id: "other", nombre: "Otro" },
    ],
    equipos: [
      { id: "e1", torneoId: "t1", nombre: "Norte", jugadores: [{ id: "j1" }, { id: "j2" }] },
      { id: "e2", torneoId: "t1", nombre: "Sur", jugadores: [{ id: "j3" }] },
      { id: "e3", torneoId: "other", nombre: "Fuera", jugadores: [{ id: "j4" }] },
    ],
    sedes: [
      { id: "s1", torneoId: "t1", nombre: "Cancha Central" },
      { id: "s2", torneoId: "other", nombre: "Otra sede" },
    ],
    categorias: [
      { id: "c1", torneoId: "t1", nombre: "Libre" },
      { id: "c2", torneoId: "other", nombre: "Otra" },
    ],
    arbitros: [{ id: "a1", torneoId: "t1", nombre: "Alex" }],
    partidos: [
      {
        id: "future-later", torneoId: "t1", estado: "programado",
        fechaHora: "2026-09-03T18:00:00.000Z", equipoLocalId: "e1",
        equipoVisitaId: "missing-team", sedeId: "s1",
      },
      {
        id: "future-first", torneoId: "t1", status: "PRE_MATCH",
        fechaHora: "2026-09-03T16:00:00.000Z", equipoLocalId: "e2",
        equipoVisitaId: "e1", lugar: "Cancha auxiliar",
      },
      { id: "past", torneoId: "t1", status: "SCHEDULED", fechaHora: "2026-09-01T18:00:00.000Z" },
      { id: "completed-future-date", torneoId: "t1", estado: "finalizado", fechaHora: "2026-09-05T18:00:00.000Z" },
      { id: "draft", torneoId: "t1", estado: "pendiente", fechaHora: null },
      { id: "invalid-date", torneoId: "t1", status: "IN_PLAY", fechaHora: "no-es-fecha" },
      { id: "future-draft", torneoId: "t1", estado: "propuesto", fechaHora: "2026-09-03T15:30:00.000Z" },
      { id: "other-match", torneoId: "other", estado: "programado", fechaHora: "2026-09-04T18:00:00.000Z" },
    ],
  };
}

function select(state = makeState(), torneoId: string | number = "t1"): TournamentOperations {
  const result = selectTournamentOperations(state, torneoId, NOW);
  if (!result) throw new Error("Se esperaba un torneo valido en el fixture");
  return result;
}

describe("selectTournamentOperations", () => {
  it("usa exclusivamente el torneo solicitado", () => {
    const result = select();
    expect(result.tournament.nombre).toBe("Copa ALTTEZ");
    expect(result.teams.map((team) => team.id)).toEqual(["e1", "e2"]);
    expect(result.matches).toHaveLength(7);
    expect(result.metrics).toMatchObject({
      teamCount: 2, rosterEntryCount: 3, categoryCount: 1, venueCount: 1, refereeCount: 1,
    });
  });

  it("separa estados competitivos, fechas validas y registros sin fecha valida", () => {
    const result = select();
    expect(result.metrics.matchCount).toBe(7);
    expect(result.metrics.datedMatchCount).toBe(5);
    expect(result.metrics.undatedMatchCount).toBe(2);
    expect(result.metrics.matchStatusCounts).toEqual({
      draft: 2, scheduled: 2, preMatch: 1, inPlay: 1, completed: 1,
    });
  });

  it("ordena próximos confirmados y enriquece sin inventar entidades", () => {
    const result = select();
    expect(result.upcomingMatches.map((item) => item.match.id)).toEqual(["future-first", "future-later"]);
    expect(result.upcomingMatches[0].localTeam?.nombre).toBe("Sur");
    expect(result.upcomingMatches[0].locationLabel).toBe("Cancha auxiliar");
    expect(result.upcomingMatches[1].venue?.nombre).toBe("Cancha Central");
    expect(result.upcomingMatches[1].locationLabel).toBe("Cancha Central");
    expect(result.upcomingMatches[1].awayTeam).toBeNull();
    expect(result.indexes.teamsById.get("e1")?.nombre).toBe("Norte");
  });

  it("acepta ids numéricos sin coerción", () => {
    const state: TournamentOperationsState = {
      torneos: [{ id: 7, nombre: "Numérico" }],
      equipos: [{ id: 10, torneoId: 7, nombre: "Equipo" }],
      partidos: [{ id: 20, torneoId: 7, status: "SCHEDULED", fechaHora: "2026-09-03T18:00:00.000Z", equipoLocalId: 10 }],
    };
    const result = select(state, 7);
    expect(result.tournament.id).toBe(7);
    expect(result.indexes.teamsById.get(10)?.nombre).toBe("Equipo");
    expect(result.upcomingMatches[0].localTeam?.id).toBe(10);
  });

  it("devuelve null para una URL sin torneo valido", () => {
    const state = makeState();
    expect(selectTournamentOperations(state, null, NOW)).toBeNull();
    expect(selectTournamentOperations(state, "missing", NOW)).toBeNull();
  });

  it("tolera colecciones opcionales ausentes y exige now valido", () => {
    const state: TournamentOperationsState = { torneos: [{ id: "t1", nombre: "Vacío" }] };
    const result = select(state);
    expect(result.metrics).toMatchObject({ teamCount: 0, rosterEntryCount: 0, matchCount: 0, upcomingMatchCount: 0 });
    expect(() => selectTournamentOperations(state, "t1", "fecha-invalida")).toThrow(TypeError);
  });
});

