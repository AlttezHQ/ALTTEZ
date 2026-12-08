import { describe, expect, it } from "vitest";
import { advanceKnockoutWinner } from "../competitionEngine";
import { generarFixture } from "../fixturesEngine";

const PHASES_BY_SLOTS = { 2: ["final"], 4: ["semis", "final"], 8: ["cuartos", "semis", "final"] };
const LEG_COMBINATIONS = [[1, 1], [1, 2], [2, 1], [2, 2]];

const names = (count) => Array.from({ length: count }, (_, index) => String.fromCharCode(65 + index));
const slotsFor = (count) => (count <= 2 ? 2 : count <= 4 ? 4 : 8);

function generate(count, playoffLegs, finalLegs) {
  return generarFixture({ id: "t", formato: "eliminacion", playoffLegs, finalLegs }, names(count).map(id => ({ id })));
}

/** Ties of a phase as arrays of legs: leg k of the tie in position i is the i-th leg-k match by `orden`. */
function tiesOf(matches, fase) {
  const phase = matches.filter(match => match.fase === fase);
  const legs = Math.max(...phase.map(match => match.legNumber));
  const byLeg = Array.from({ length: legs }, (_, index) =>
    phase.filter(match => match.legNumber === index + 1).sort((a, b) => a.orden - b.orden)
  );
  return byLeg[0].map((_, slot) => byLeg.map(leg => leg[slot]));
}

const byId = (matches, id) => matches.find(match => match.id === id);
const isTeam = (id) => typeof id === "string";
const hasBothTeams = (match) => isTeam(match.equipoLocalId) && isTeam(match.equipoVisitaId);
const isPlayed = (match) => match.estado === "finalizado";

function record(matches, id, golesLocal, golesVisita) {
  return matches.map(match => (match.id === id
    ? { ...match, golesLocal, golesVisita, estado: "finalizado", status: "COMPLETED" }
    : match));
}

/** The team that sorts first alphabetically wins every leg 1-0. Returns the final state. */
function playOut(initial) {
  let matches = initial;
  for (;;) {
    const next = [...matches].sort((a, b) => a.orden - b.orden).find(match => hasBothTeams(match) && !isPlayed(match) && match.estado !== "bye");
    if (!next) return matches;
    const homeWins = next.equipoLocalId < next.equipoVisitaId;
    matches = advanceKnockoutWinner(record(matches, next.id, homeWins ? 1 : 0, homeWins ? 0 : 1), next.id, undefined);
  }
}

describe.each(LEG_COMBINATIONS)("eliminación directa con eliminatoria a %i y final a %i partido(s)", (playoffLegs, finalLegs) => {
  describe.each([2, 3, 4, 5, 6, 7, 8])("%i equipos", (count) => {
    const phases = PHASES_BY_SLOTS[slotsFor(count)];

    it("crea cada cruce con todas sus vueltas", () => {
      const matches = generate(count, playoffLegs, finalLegs);

      phases.forEach((fase, index) => {
        const legs = fase === "final" ? finalLegs : playoffLegs;
        const ties = tiesOf(matches, fase);
        expect(ties).toHaveLength(slotsFor(count) / 2 ** (index + 1));
        ties.forEach(tie => expect(tie.map(match => match.legNumber)).toEqual(Array.from({ length: legs }, (_, leg) => leg + 1)));
      });
    });

    it("en la vuelta de cada cruce invierte local y visita", () => {
      const matches = generate(count, playoffLegs, finalLegs);

      for (const fase of phases) {
        for (const [first, second] of tiesOf(matches, fase).filter(tie => tie.length === 2)) {
          expect([second.equipoLocalId, second.equipoVisitaId]).toEqual([first.equipoVisitaId, first.equipoLocalId]);
        }
      }
    });

    it("coloca desde la generación a quien pasa directo en el cruce siguiente, ida y vuelta", () => {
      const matches = generate(count, playoffLegs, finalLegs);
      const [firstPhase, nextPhase] = phases;
      if (!nextPhase) return;
      const nextTies = tiesOf(matches, nextPhase);

      tiesOf(matches, firstPhase).forEach(([leg1], slot) => {
        const withBye = leg1.equipoLocalId === null || leg1.equipoVisitaId === null;
        if (!withBye) return;
        const advancing = leg1.equipoLocalId ?? leg1.equipoVisitaId;
        const [nextLeg1, nextLeg2] = nextTies[Math.floor(slot / 2)];
        const homeSide = slot % 2 === 0;
        expect(homeSide ? nextLeg1.equipoLocalId : nextLeg1.equipoVisitaId).toBe(advancing);
        if (nextLeg2) expect(homeSide ? nextLeg2.equipoVisitaId : nextLeg2.equipoLocalId).toBe(advancing);
      });
    });

    it("jugando todos los partidos disponibles se llega a una final jugable y queda un campeón", () => {
      const matches = generate(count, playoffLegs, finalLegs);
      const finalLegsBefore = matches.filter(match => match.fase === "final");
      expect(finalLegsBefore.length).toBe(finalLegs);

      const played = playOut(matches);
      const [finalTie] = tiesOf(played, "final");

      expect(finalTie.every(match => hasBothTeams(match) && isPlayed(match))).toBe(true);
      const wins = names(count).map(team => finalTie.reduce(
        (sum, match) => sum + (match.equipoLocalId === team ? match.golesLocal : 0) + (match.equipoVisitaId === team ? match.golesVisita : 0), 0));
      expect(wins[0]).toBeGreaterThan(Math.max(...wins.slice(1)));
    });
  });
});

describe("cruce a ida y vuelta", () => {
  const legsOfFirstSemi = (matches) => tiesOf(matches, "semis")[0];
  const finalOf = (matches) => tiesOf(matches, "final")[0];

  it("no avanza a nadie hasta jugar la vuelta", () => {
    const matches = generate(4, 2, 2);
    const [leg1] = legsOfFirstSemi(matches);

    const afterLeg1 = advanceKnockoutWinner(record(matches, leg1.id, 1, 0), leg1.id, leg1.equipoLocalId);

    expect(finalOf(afterLeg1).map(match => [match.equipoLocalId, match.equipoVisitaId])).toEqual([[null, null], [null, null]]);
  });

  it("avanza al que gana el global aunque haya perdido la ida de visitante", () => {
    let matches = generate(4, 2, 2);
    const [leg1, leg2] = legsOfFirstSemi(matches);
    const [home, away] = [leg1.equipoLocalId, leg1.equipoVisitaId];

    matches = advanceKnockoutWinner(record(matches, leg1.id, 1, 0), leg1.id, undefined);
    matches = advanceKnockoutWinner(record(matches, leg2.id, 0, 2), leg2.id, undefined);

    const [finalLeg1, finalLeg2] = finalOf(matches);
    expect(finalLeg1.equipoLocalId).toBe(away);
    expect(finalLeg2.equipoVisitaId).toBe(away);
    expect([finalLeg1, finalLeg2].some(match => match.equipoLocalId === home || match.equipoVisitaId === home)).toBe(false);
  });

  it("con global igualado solo avanza el equipo que designa el desempate", () => {
    let matches = generate(4, 2, 1);
    const [leg1, leg2] = legsOfFirstSemi(matches);
    const away = leg1.equipoVisitaId;

    matches = advanceKnockoutWinner(record(matches, leg1.id, 1, 0), leg1.id, undefined);
    const level = record(matches, leg2.id, 1, 0);
    const undecided = advanceKnockoutWinner(level, leg2.id, undefined);
    expect(finalOf(undecided)[0].equipoLocalId).toBeNull();

    const decided = advanceKnockoutWinner(level, leg2.id, away);
    expect(finalOf(decided)[0].equipoLocalId).toBe(away);
  });

  it("con global igualado ignora un desempate que no es de ninguno de los dos equipos", () => {
    let matches = generate(4, 2, 1);
    const [leg1, leg2] = legsOfFirstSemi(matches);

    matches = advanceKnockoutWinner(record(matches, leg1.id, 1, 0), leg1.id, undefined);
    const advanced = advanceKnockoutWinner(record(matches, leg2.id, 1, 0), leg2.id, "Z");

    expect(finalOf(advanced)[0].equipoLocalId).toBeNull();
  });

  it("avanza igual si se registra la vuelta antes que la ida", () => {
    let matches = generate(4, 2, 1);
    const [leg1, leg2] = legsOfFirstSemi(matches);
    const home = leg1.equipoLocalId;

    matches = advanceKnockoutWinner(record(matches, leg2.id, 0, 1), leg2.id, undefined);
    expect(finalOf(matches)[0].equipoLocalId).toBeNull();
    matches = advanceKnockoutWinner(record(matches, leg1.id, 2, 0), leg1.id, undefined);

    expect(byId(matches, finalOf(matches)[0].id).equipoLocalId).toBe(home);
  });
});

describe("tres equipos", () => {
  it("al jugar la única semifinal la final queda con el mejor sembrado y el ganador", () => {
    const matches = generate(3, 1, 1);
    const playable = matches.find(match => match.fase === "semis" && hasBothTeams(match));

    const advanced = advanceKnockoutWinner(record(matches, playable.id, 0, 1), playable.id, undefined);
    const final = advanced.find(match => match.fase === "final");

    expect([final.equipoLocalId, final.equipoVisitaId].sort()).toEqual(["A", playable.equipoVisitaId]);
  });
});
