import { describe, expect, it } from "vitest";
import { generarFixture } from "../fixturesEngine";
import { KNOCKOUT_PHASES, generateKnockoutBracket, knockoutRounds } from "../knockoutBracket";

const names = (count) => Array.from({ length: count }, (_, index) => `team-${index + 1}`);
const generate = (count) => generarFixture({ id: "t", formato: "eliminacion" }, names(count).map(id => ({ id })));
const phasesOf = (matches) => [...new Set(matches.map(match => match.fase))];
const hasBothTeams = (match) => match.equipoLocalId && match.equipoVisitaId;

const OLD_PAGE_PHASES = ["octavos", "cuartos", "semis", "final"];
const OLD_PAGE_LABELS = { octavos: "Octavos de final", cuartos: "Cuartos de final", semis: "Semifinales", final: "Final" };

describe("rounds offered by the final-phase page", () => {
  it.each([17, 20, 32])("%i teams: every generated phase is offered, earliest round first", count => {
    const matches = generate(count);
    const rounds = knockoutRounds(matches);

    expect(rounds.map(round => round.phase)).toEqual(["treintaidosavos", "octavos", "cuartos", "semis", "final"]);
    expect(rounds.map(round => round.phase).sort()).toEqual(phasesOf(matches).sort());
    expect(rounds.flatMap(round => round.matches)).toHaveLength(matches.length);
  });

  it.each([17, 20, 32])("%i teams: the opening round offers every match that can be played", count => {
    const matches = generate(count);
    const opening = knockoutRounds(matches)[0];

    expect(opening.matches.filter(hasBothTeams)).toEqual(matches.filter(match => match.fase === "treintaidosavos" && hasBothTeams(match)));
    expect(opening.matches.filter(hasBothTeams).length).toBeGreaterThan(0);
  });

  it("offers the opening round of a groups + final phase bracket with 17 qualified teams", () => {
    const qualified = names(17).map((equipoId, index) => ({ equipoId, seed: index + 1 }));
    const matches = generateKnockoutBracket(qualified, { torneoId: "t", categoriaId: "c", crossingMethod: "manual" });

    expect(knockoutRounds(matches).map(round => round.phase)).toEqual(["treintaidosavos", "octavos", "cuartos", "semis", "final"]);
  });

  it.each(Array.from({ length: 15 }, (_, index) => index + 2))("%i teams: the same rounds, labels and order as before", count => {
    const matches = generate(count);
    const rounds = knockoutRounds(matches);
    const before = OLD_PAGE_PHASES.filter(phase => matches.some(match => match.fase === phase));

    expect(rounds.map(round => round.phase)).toEqual(before);
    for (const round of rounds) {
      expect(round.label).toBe(OLD_PAGE_LABELS[round.phase]);
      expect(round.matches).toEqual(matches.filter(match => match.fase === round.phase).sort((a, b) => a.orden - b.orden));
    }
  });

  it("labels the opening round of a 32-slot bracket by its size", () => {
    expect(knockoutRounds(generate(17))[0].label).toBe("Dieciseisavos de final");
  });

  it("offers a third-place match after the final and ignores matches outside the knockout", () => {
    const matches = [
      ...generate(4),
      { id: "bronze", fase: "tercer_puesto", orden: 9999 },
      { id: "group", fase: "grupos", orden: 1 },
    ];
    const rounds = knockoutRounds(matches);

    expect(rounds.map(round => round.phase)).toEqual(["semis", "final", "tercer_puesto"]);
    expect(rounds.at(-1)).toMatchObject({ label: "Tercer puesto", matches: [{ id: "bronze" }] });
  });

  it("lists the third-place phase after the final in the shared phase list", () => {
    expect(KNOCKOUT_PHASES).toEqual(["treintaidosavos", "octavos", "cuartos", "semis", "final", "tercer_puesto"]);
  });
});
