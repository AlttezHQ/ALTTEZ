import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { WizardCreated } from "../../state/types";
import { copyText } from "../../steps/done/clipboard";
import { DoneScreen } from "../../steps/done/DoneScreen";

const created: WizardCreated = { id: "torneo-42", slug: "copa-del-barrio", nombre: "Copa del Barrio" };
const summary = { teams: 8, categories: 2, matches: 15, jornadas: 5, startDate: "1 mar 2027", endDate: "30 abr 2027" };
const baseProps = {
  created,
  publicUrl: "https://alttez.test/t/copa-del-barrio",
  isPublished: false,
  summary,
  copyState: "idle" as const,
  isCopying: false,
  isWorking: false,
  error: null,
  confirmingUnpublish: false,
  onCopy: vi.fn(),
  onPublish: vi.fn(),
  onRequestUnpublish: vi.fn(),
  onCancelUnpublish: vi.fn(),
  onConfirmUnpublish: vi.fn(),
  onGoToTournament: vi.fn(),
  onCreateAnother: vi.fn(),
};

const renderScreen = (props: ComponentProps<typeof DoneScreen>) => renderToStaticMarkup(<DoneScreen {...props} />);

describe("DoneScreen", () => {
  it("shows a return path when no tournament was created", () => {
    const markup = renderScreen({ ...baseProps, created: null });
    expect(markup).toContain("Todavía no hay un torneo creado");
    expect(markup).toContain('href="/torneos/crear"');
    expect(markup).not.toContain("Publicar torneo");
  });

  it("shows the draft status, localized counts and a prominent publish action", () => {
    const markup = renderScreen(baseProps);
    expect(markup).toContain("<h2");
    expect(markup).not.toContain("<h1");
    expect(markup).toContain("Copa del Barrio");
    expect(markup).toContain("Borrador");
    const text = markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(text).toMatch(/\b8 equipos\b/);
    expect(text).toMatch(/\b2 categorías\b/);
    expect(text).toMatch(/\b15 partidos\b/);
    expect(text).toMatch(/\b5 jornadas\b/);
    expect(markup).toContain("1 mar 2027 al 30 abr 2027");
    expect(markup).toContain("Hoy solo tú puedes ver este torneo.");
    expect(markup).toContain("Publicar torneo");
    expect(markup.indexOf("Al publicar, cualquier persona")).toBeLessThan(markup.indexOf("Publicar torneo"));
    expect(markup.indexOf("Publicar torneo")).toBeLessThan(markup.indexOf("Enlace público"));
    expect(markup).not.toContain("Compartir por WhatsApp");
    expect(markup).not.toContain("Despublicar");
  });

  it("shows the published link before sharing actions and supports unpublishing", () => {
    const markup = renderScreen({ ...baseProps, isPublished: true });
    const message = encodeURIComponent("Mira el torneo Copa del Barrio: https://alttez.test/t/copa-del-barrio");
    expect(markup).toContain("Publicado");
    expect(markup.indexOf("Enlace público")).toBeLessThan(markup.indexOf("Compartir por WhatsApp"));
    expect(markup).toContain("Compartir por WhatsApp");
    expect(markup).toContain(`href="https://wa.me/?text=${message}"`);
    expect(markup).toContain('target="_blank" rel="noopener"');
    expect(markup).toContain("Despublicar");
    expect(markup).not.toContain("Publicar torneo");
  });

  it("shows the error and keeps the draft state with a retry when publishing failed", () => {
    const markup = renderScreen({ ...baseProps, error: "No pudimos publicar el torneo. Inténtalo de nuevo." });
    expect(markup).toContain("No pudimos publicar el torneo. Inténtalo de nuevo.");
    expect(markup).toContain("Borrador");
    expect(markup).toContain("Publicar torneo");
    expect(markup).not.toContain("Publicado");
    expect(markup).not.toContain("Compartir por WhatsApp");
    expect(markup).not.toContain("Despublicar");
  });
});

describe("copyText", () => {
  it("reports a successful clipboard write", async () => {
    const writer = vi.fn(async () => undefined);
    await expect(copyText(writer, "https://alttez.test/t/copa-del-barrio")).resolves.toBe(true);
    expect(writer).toHaveBeenCalledWith("https://alttez.test/t/copa-del-barrio");
  });
});
