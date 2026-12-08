import { describe, expect, it } from "vitest";
import { selectTeamsPageViewModel } from "../../../domain/teams/teamSelectors";
import type { TournamentTeamEntity } from "../../../domain/teams/teamTypes";

const teams: TournamentTeamEntity[] = [
  { id: "t1-z", torneoId: "t1", nombre: "Zulu", grupo: "A", delegado: "Delegado Z", jugadores: Array.from({ length: 11 }, (_, index) => ({ id: `z-${index}` })) },
  { id: "t1-a", torneoId: "t1", nombre: "Alfa", grupo: "B", jugadores: [] },
  { id: "t1-b", torneoId: "t1", nombre: "Beta", grupo: "B", jugadores: [{ id: "b1" }] },
  { id: "t2-x", torneoId: "t2", nombre: "Otro torneo", grupo: "X", delegado: "Delegado X", jugadores: Array.from({ length: 11 }, (_, index) => ({ id: `x-${index}` })) },
];

function view(search = "", statusFilter: "todos" | "active" | "pending" | "incomplete" = "todos") {
  return selectTeamsPageViewModel({ torneoActivoId: "t1", tournamentName: "Copa Norte", teams, search, statusFilter });
}

describe("selectTeamsPageViewModel", () => {
  it("shows only the selected tournament, sorts names, and summarizes all its teams", () => {
    const result = view();
    expect(result.tournamentName).toBe("Copa Norte");
    expect(result.teams.map(({ name }) => name)).toEqual(["Alfa", "Beta", "Zulu"]);
    expect(result.summary).toEqual({ total: 3, categories: 2, completeSquads: 1 });
  });

  it("filters by a trimmed case-insensitive search and operational status", () => {
    expect(view("  zULu ", "active").teams.map(({ name, status }) => [name, status])).toEqual([["Zulu", "active"]]);
    expect(view("", "incomplete").teams.map(({ name }) => name)).toEqual(["Alfa"]);
    expect(view("", "pending").teams.map(({ name }) => name)).toEqual(["Beta"]);
  });
});
