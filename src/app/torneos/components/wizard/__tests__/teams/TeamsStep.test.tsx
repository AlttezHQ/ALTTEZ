import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PasteTeamsPanel from "../../steps/teams/PasteTeamsPanel";
import TeamsTable from "../../steps/teams/TeamsTable";
import { createPastedTeamRecords } from "../../teamImport";
import { parsePastedTeams } from "../../pasteParser";

const state = {
  data: { categorias: [{ id: "general", nombre: "General" }] },
  teams: { general: [{ id: "tigres", name: "Tigres FC", delegate: "Ana Pérez", status: "Completo" }] },
};

vi.mock("../../WizardProvider", () => ({
  useWizard: () => ({ state }),
}));

describe("teams step", () => {
  it("shows the paste-first empty state with Excel and manual alternatives", () => {
    const html = renderToStaticMarkup(<PasteTeamsPanel
      currentTeams={[]}
      onAddTeams={() => {}}
      onImportExcel={() => {}}
      onDownloadTemplate={() => {}}
      onAddOne={() => {}}
    />);

    expect(html).toContain("Lista de equipos");
    expect(html).toContain("Agregar 0 equipos");
    expect(html).toContain("Importar un archivo de Excel");
    expect(html).toContain("Descargar plantilla");
    expect(html).toContain("Agregar uno por uno");
  });
  it("assigns distinct numeric IDs across two ten-team pastes", () => {
    const pasted = parsePastedTeams(Array.from({ length: 10 }, (_, index) => `Equipo ${index + 1}`).join("\n")).teams;
    const firstPaste = createPastedTeamRecords(pasted, [], () => 42);
    const secondPaste = createPastedTeamRecords(pasted, firstPaste, () => 42);
    const allTeams = [...firstPaste, ...secondPaste];
    expect(allTeams).toHaveLength(20);
    expect(allTeams.every(team => typeof team.id === "number")).toBe(true);
    expect(new Set(allTeams.map(team => team.id)).size).toBe(20);
  });

  it("renders team details and status in the category list", () => {
    const html = renderToStaticMarkup(<TeamsTable catId="general" onRemoveTeam={() => {}} />);

    expect(html).toContain("Tigres FC");
    expect(html).toContain("Ana Pérez");
    expect(html).toContain("Activo");
    expect(html).toContain("Quitar o dar de baja a Tigres FC");
  });
});
