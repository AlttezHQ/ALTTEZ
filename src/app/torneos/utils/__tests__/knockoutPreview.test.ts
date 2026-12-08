import { describe, expect, it } from "vitest";
import { generarFixture } from "../fixturesEngine";
import { estimateCategory, previewFixture } from "../wizardEstimate";

interface GeneratedMatch {
  fase: string;
  ronda: number;
  legNumber?: number;
  equipoLocalId: string | null;
  equipoVisitaId: string | null;
}

const names = (count: number) => Array.from({ length: count }, (_, index) => String.fromCharCode(65 + index));

function generate(teams: string[], legs: { playoffLegs?: number; finalLegs?: number } = {}): GeneratedMatch[] {
  return generarFixture({ id: "t", formato: "eliminacion", ...legs }, teams.map(id => ({ id }))) as GeneratedMatch[];
}

const firstRound = (matches: GeneratedMatch[]) =>
  matches.filter(match => match.ronda === 1).map(match => [match.equipoLocalId, match.equipoVisitaId]);

describe("eliminación directa: la vista previa y la generación usan el mismo bracket", () => {
  it.each([2, 3, 4, 5, 6, 7, 8, 12])("%i equipos: la vista previa muestra los partidos reales de la primera ronda generada", count => {
    const teams = names(count);
    const preview = previewFixture({ format: "eliminacion" }, teams)[0].map(match => [match.home, match.away]);
    const generated = firstRound(generate(teams)).filter(pairing => pairing[0] !== null && pairing[1] !== null);

    expect(preview).toEqual(generated);
  });

  it.each([[1, 1], [2, 1], [1, 2], [2, 2]])("2 y 4 equipos con eliminatoria a %i y final a %i: la vista previa lista todas las vueltas de la primera ronda", (playoffLegs, finalLegs) => {
    for (const count of [2, 4]) {
      const teams = names(count);
      const preview = previewFixture({ format: "eliminacion", playoffLegs, finalLegs }, teams)[0].map(match => [match.home, match.away]);

      expect(preview).toEqual(firstRound(generate(teams, { playoffLegs, finalLegs })));
    }
  });

  it("2 equipos con final a dos partidos: la vista previa muestra ida y vuelta con la localía invertida", () => {
    const preview = previewFixture({ format: "eliminacion", finalLegs: 2 }, ["A", "B"])[0].map(match => [match.home, match.away]);

    expect(preview).toEqual([["A", "B"], ["B", "A"]]);
  });

  it("5 equipos: tres pasan directo y los otros dos juegan entre sí, sin cruces vacíos", () => {
    const generated = firstRound(generate(names(5)));

    expect(generated.filter(pairing => pairing[0] === null && pairing[1] === null)).toEqual([]);
    expect(generated.filter(pairing => pairing[0] !== null && pairing[1] !== null)).toEqual([["D", "E"]]);
    expect(generated.filter(pairing => pairing[0] === null || pairing[1] === null)).toHaveLength(3);
  });

  it.each([1, 2])("4 equipos con final a %i partido(s): la final generada tiene esos partidos", finalLegs => {
    const finals = generate(names(4), { finalLegs }).filter(match => match.fase === "final");

    expect(finals).toHaveLength(finalLegs);
  });

  it("la ida y vuelta de eliminatoria y de final se refleja en las semifinales y la final generadas", () => {
    const matches = generate(names(4), { playoffLegs: 2, finalLegs: 2 });

    expect(matches.filter(match => match.fase === "semis")).toHaveLength(4);
    expect(matches.filter(match => match.fase === "final")).toHaveLength(2);
  });

  it.each([
    [3, 1, 1], [5, 1, 1], [6, 1, 2], [7, 2, 1], [8, 2, 2], [12, 1, 2],
  ])("%i equipos (eliminatoria a %i, final a %i): los partidos por jugar coinciden con la estimación", (count, playoffLegs, finalLegs) => {
    const matches = generate(names(count), { playoffLegs, finalLegs });
    const playable = matches.filter(match => !(match.ronda === 1 && (match.equipoLocalId === null || match.equipoVisitaId === null)));

    expect(playable).toHaveLength(estimateCategory("c", count, { format: "eliminacion", playoffLegs, finalLegs }).totalMatches);
  });
});
