import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import BasicsStep from "../../steps/BasicsStep";
import type { WizardState } from "../../state/types";
import { createInitialState } from "../../state/initial";

const wizard = vi.hoisted(() => ({ value: null as null | { state: WizardState; update: (key: keyof WizardState["data"], value: unknown) => void; profileDefaults: { organizador?: string; sedePrincipal?: string } } }));
vi.mock("../../WizardProvider", () => ({ useWizard: () => wizard.value }));

const filled = createInitialState({
  nombre: "Copa del Club", deporte: "Fútbol", temporada: "2027", fechaInicio: "2027-03-01", fechaFin: "2027-03-10",
  organizador: "Club Central", sedePrincipal: "Cancha central",
});
const emptyWithErrors: WizardState = {
  ...createInitialState(),
  step1Errors: { nombre: true, fechaInicio: true, fechaFin: true },
};
const profileDefaults = { organizador: "Club Central", sedePrincipal: "Cancha central" };
const useState = (state: WizardState) => { wizard.value = { state, update: vi.fn(), profileDefaults }; };

beforeEach(() => useState(filled));

describe("BasicsStep", () => {
  it("links each required field to its label and shows the error under the exact empty field", () => {
    useState(emptyWithErrors);
    const markup = renderToStaticMarkup(<BasicsStep />);
    expect(markup.match(/required=""/g)).toHaveLength(3);
    for (const label of ["Nombre del torneo", "Fecha de inicio", "Fecha de fin"]) {
      const controlId = markup.match(new RegExp(`<label for="([^"]+)"[^>]*>${label}`))?.[1];
      expect(controlId).toBeTruthy();
      expect(markup).toContain(`id="${controlId}-error"`);
      expect(markup).toContain(`aria-describedby="${controlId}-error"`);
    }
    expect(markup).toContain("Escribe el nombre del torneo");
    expect(markup).toContain("Elige la fecha de inicio");
    expect(markup).toContain("Elige la fecha de fin");
    expect(markup.match(/Este campo es obligatorio\./g)).toBeNull();
    expect(markup.match(/type="date"/g)).toHaveLength(2);
  });
  it("keeps the end-before-start validation message", () => {
    useState(createInitialState({
      ...filled.data,
      fechaInicio: "2027-03-10",
      fechaFin: "2027-03-01",
    }));
    const markup = renderToStaticMarkup(<BasicsStep />);
    expect(markup).toContain("La fecha de fin debe ser posterior a la fecha de inicio.");
  });

  it("shows no errors for filled fields and keeps the profile hint and the season suggestion", () => {
    const markup = renderToStaticMarkup(<BasicsStep />);
    expect(markup).not.toContain("Este campo es obligatorio.");
    expect(markup).not.toContain('aria-invalid="true"');
    expect(markup).toContain("Desde tu perfil");
    expect(markup).toContain("Sugerida desde las fechas: 2027");
  });
});
