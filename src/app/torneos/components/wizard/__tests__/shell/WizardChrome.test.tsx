import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LiveSummary, WizardHeader } from "../../WizardChrome";
import { StepHeader } from "../../chrome/StepHeader";
import { WizardStepper } from "../../chrome/WizardStepper";
import { estimateFor, summarize } from "../../state/derived";
import { createInitialState } from "../../state/initial";

describe("wizard progress and live summary", () => {
  it("announces the current step and names completed steps that can be reopened", () => {
    const markup = renderToStaticMarkup(createElement(WizardStepper, {
      step: "teams",
      onStepClick: () => undefined,
    }));

    expect(markup).toContain('aria-current="step"');
    expect(markup).toContain('aria-label="Lo básico, volver a este paso"');
    expect(markup).toContain("Equipos");
    expect(markup).toContain("Formato");
    expect(markup).toContain("Listo");
  });

  it("shows tournament estimates and the information still missing", () => {
    const state = createInitialState(null);
    state.data.nombre = "";
    state.data.deporte = "";
    state.data.fechaInicio = "";
    state.data.fechaFin = "";
    state.data.categorias = [];
    state.data.horarios = [];
    const summary = summarize(state);
    const estimate = estimateFor(state.data, state.teams, state.structures);
    const markup = renderToStaticMarkup(createElement(LiveSummary, { state, summary, estimate }));

    expect(markup).toContain("Partidos estimados");
    expect(markup).toContain("Jornadas");
    expect(markup).toContain("Fin estimado");
    expect(markup).toContain("Nombre del torneo");
    expect(markup).toContain("Deporte");
    expect(markup).toContain("Fecha de fin");
    expect(markup).not.toContain("Fecha de cierre");
    expect(markup).toContain("Al menos una categoría");
    expect(markup).toContain("Un día de juego");
  });
  it("renders one shared step heading from the registry", () => {
    const markup = renderToStaticMarkup(createElement(StepHeader, { step: "schedule" }));

    expect(markup).toContain("Paso 4 de 6");
    expect(markup).toMatch(/<h2[^>]*>Horarios<\/h2>/);
    expect(markup).toContain("Define los días y horarios de juego");
  });

  it("keeps the done header short and omits saved status", () => {
    const markup = renderToStaticMarkup(createElement(WizardHeader, {
      savedAt: Date.now(),
      isOnline: true,
      isDone: true,
    }));

    expect(markup).toContain("<h1");
    expect(markup).not.toContain("Organiza la competencia paso a paso");
    expect(markup).not.toContain("Guardado");
  });
});
