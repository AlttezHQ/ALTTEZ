import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PublicTournamentView from "../PublicTournamentView";
import type { PublicCategory, PublicMatch, PublicStandings, PublicTeam, PublicTournament } from "../types";

const tournament: PublicTournament = {
  nombre: "Copa Barrio",
  deporte: "Fútbol",
  temporada: "2027",
  fechaInicio: "2027-03-01",
  fechaFin: "2027-03-07",
  sedePrincipal: "Cancha Municipal",
  organizador: "Liga Demo ALTTEZ",
};
const teams: PublicTeam[] = [
  { id: "local", nombre: "Atlético del Parque", categoriaId: "general" },
  { id: "visitor", nombre: "Unión Central", categoriaId: "general" },
];
const categories: PublicCategory[] = [{ id: "general", nombre: "General", format: "todos_contra_todos" }];
const noResults: PublicStandings = {
  type: "single",
  hasResults: false,
  data: teams.map((team) => ({ equipoId: team.id, nombre: team.nombre, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, dg: 0, pts: 0 })),
};
const copyLink = async () => true;
const shareWhatsApp = () => {};

function renderScreen({
  initialTab = "fixture",
  matches = [],
  standings = { general: noResults },
}: {
  initialTab?: string;
  matches?: PublicMatch[];
  standings?: Record<string, PublicStandings>;
} = {}) {
  return renderToStaticMarkup(
    <PublicTournamentView
      tournament={tournament}
      teams={teams}
      matches={matches}
      standings={standings}
      categories={categories}
      status="ready"
      initialTab={initialTab}
      onCopyLink={copyLink}
      onShareWhatsApp={shareWhatsApp}
    />,
  );
}

describe("public tournament view", () => {
  it("shows dates, venue, organizer, season and the next step for an empty calendar", () => {
    const markup = renderScreen();
    expect(markup).toContain("1 mar 2027 – 7 mar 2027");
    expect(markup).toContain("Cancha Municipal");
    expect(markup).toContain("Liga Demo ALTTEZ");
    expect(markup).toContain("Fútbol · 2027");
    expect(markup).toContain("El calendario se publicará pronto");
    expect(markup).not.toContain("Patrocinan este torneo");
  });

  it("does not present zero-point standings before results exist", () => {
    const markup = renderScreen({ initialTab: "tabla" });
    expect(markup).toContain("Las posiciones aparecerán con los primeros resultados");
    expect(markup).not.toContain("PTS");
  });

  it("shows a scheduled fixture without inventing a score", () => {
    const match: PublicMatch = {
      id: "match-1",
      categoriaId: "general",
      equipoLocalId: "local",
      equipoVisitaId: "visitor",
      estado: "programado",
      fechaHora: "2027-03-06T16:00:00",
    };
    const markup = renderScreen({ matches: [match] });
    expect(markup).toContain("Programado");
    expect(markup).toContain("vs.");
    expect(markup).toContain("Atlético del Parque");
    expect(markup).toContain("Unión Central");
    expect(markup).not.toContain("0 – 0");
  });
});
