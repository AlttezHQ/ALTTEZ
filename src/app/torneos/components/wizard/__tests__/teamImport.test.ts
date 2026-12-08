import { describe, expect, it } from "vitest";
import { needsDecision, normalizeName, parseImportRows, planImport, resolveImport } from "../teamImport";
import type { ImportSnapshot, ImportedTeam } from "../teamImport";
import type { WizardData } from "../state/types";

const data: WizardData = {
  nombre: "Torneo", deporte: "Fútbol", temporada: "2026", fechaInicio: "", fechaFin: "", organizador: "", sedePrincipal: "", descripcion: "", formato: "liguilla",
  categorias: [{ id: "sub11", nombre: "Sub-11", teams: 0 }], multiplesCategorias: false, autoBorrador: false, sedeUbicacion: "", numCanchas: 1, duracionPartido: 60, margenEntrePartidos: 0, arbitros: [], horarios: [],
};
const imported = (name: string, category = "Sub 11"): ImportedTeam => ({ name, category, delegate: "", players: 0 });
const snapshot = (teams: ImportSnapshot["teams"] = {}): ImportSnapshot => ({ data, structures: {}, teams });

describe("team import", () => {
  it("normalizes case, whitespace, and hyphens for category and team duplicates", () => {
    expect(normalizeName(" Sub- 11 ")).toBe("sub11");
    expect(planImport([imported(" Águilas ")], snapshot({ sub11: [{ id: 7, name: "águilas", status: "Completo" }] }), () => 99).conflicts).toEqual([
      { category: "Sub-11", teamName: " Águilas ", newData: imported(" Águilas "), existingId: 7 },
    ]);
  });

  it("detects repeated imported names as conflicts and adds only the first", () => {
    const plan = planImport([imported("Halcones"), imported("halcones")], snapshot(), () => 14);
    expect(plan.conflicts).toHaveLength(1);
    expect(plan.teams.sub11).toEqual([{ ...imported("Halcones"), id: 14, status: "Completo" }]);
  });
  it("keeps imported team IDs unique when the factory repeats or collides", () => {
    const plan = planImport([imported("Uno"), imported("Dos")], snapshot({ sub11: [{ id: 7, name: "Existente" }] }), () => 7);
    expect(plan.teams.sub11.map(team => team.id)).toEqual([7, 8, 9]);
  });

  it("groups orphan teams by normalized category and creates their category on resolution", () => {
    const plan = planImport([imported("Uno", "Femenino"), imported("Dos", "feme nino"), imported("Tres")], snapshot(), () => 1);
    expect(plan.orphans).toEqual(["Femenino"]);
    expect(plan.orphanTeams).toEqual([imported("Uno", "Femenino"), imported("Dos", "feme nino")]);
    const result = resolveImport(plan, snapshot(), "skip", { category: () => "female", team: () => 5 });
    expect(result.data.categorias.at(-1)).toEqual({ id: "female", nombre: "Femenino", teams: 0 });
    expect(result.teams.female).toEqual([
      { ...imported("Uno", "Femenino"), id: 5, status: "Completo" },
      { ...imported("Dos", "feme nino"), id: 6, status: "Completo" },
    ]);
    expect(result.structures.female).toMatchObject({ format: "liguilla", vueltas: 1, faseFinal: "final", status: "configured" });
  });

  it("reviews duplicate teams inside a new category the same way as in an existing one", () => {
    const rows = [imported("Osos", "Sub 13"), imported("osos", "Sub 13"), imported("  Osos  ", "sub13"), imported("Alpha", "Sub 13"), imported("Alpha", "Sub 13"), imported("Beta", "Sub 13")];
    const plan = planImport(rows, snapshot(), () => 1);
    expect(plan.orphans).toEqual(["Sub 13"]);
    expect(plan.conflicts.map(conflict => [conflict.category, conflict.teamName])).toEqual([["Sub 13", "osos"], ["Sub 13", "  Osos  "], ["Sub 13", "Alpha"]]);
    expect(needsDecision(plan)).toBe(true);

    const skipped = resolveImport(plan, snapshot(), "skip", { category: () => "s13", team: () => 10 });
    expect(skipped.teams.s13.map(team => team.name)).toEqual(["Osos", "Alpha", "Beta"]);
    const replaced = resolveImport(plan, snapshot(), "replace", { category: () => "s13", team: () => 10 });
    expect(replaced.teams.s13.map(team => [team.id, team.name])).toEqual([[10, "  Osos  "], [11, "Alpha"], [12, "Beta"]]);
  });

  it("replaces conflicting data while preserving the stored id, or keeps it when skipped", () => {
    const existing = { id: "stored", name: "Tigres", delegate: "Old", players: 2, status: "Completo" };
    const replacement = { ...imported("TIGRES"), delegate: "New", players: 18 };
    const plan = planImport([replacement], snapshot({ sub11: [existing] }));
    expect(resolveImport(plan, snapshot(), "skip").teams.sub11).toEqual([existing]);
    expect(resolveImport(plan, snapshot(), "replace").teams.sub11).toEqual([{ ...replacement, id: "stored", status: "Completo" }]);
  });

  it("detects empty rows and missing name headers, then parses optional fields", () => {
    expect(parseImportRows([["Equipo"]])).toEqual({ status: "empty" });
    expect(parseImportRows([["Delegado"], ["A"]])).toEqual({ status: "missingNameColumn" });
    expect(parseImportRows([["Nombre del equipo", "Categoría", "Delegado", "Jugadores"], ["  Tigres ", "Sub 11", " Ana ", "15"]])).toEqual({
      status: "ok", teams: [{ name: "Tigres", category: "Sub 11", delegate: "Ana", players: 15 }],
    });
  });
});
