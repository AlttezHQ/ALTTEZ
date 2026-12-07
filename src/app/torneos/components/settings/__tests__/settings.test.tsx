import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BasicInfoSection } from "../BasicInfoSection";
import { DetailsSection } from "../DetailsSection";
import { PublicPageSection } from "../PublicPageSection";
import { runAction } from "../settingsFeedback";
import type { SettingsForm, SettingsTournament } from "../types";

const form: SettingsForm = {
  nombre: "Copa Barrio",
  deporte: "Fútbol",
  temporada: "2026-I",
  fechaInicio: "",
  fechaFin: "",
  organizador: "",
  sedePrincipal: "",
  descripcion: "",
  contacto: "",
  premios: "",
  visibilidad: "publico",
};

const tournament: SettingsTournament = { id: "t1", nombre: "Copa Barrio" };
const noop = () => {};

const basic = (notice?: { tone: "success" | "danger"; message: string }) =>
  renderToStaticMarkup(<BasicInfoSection form={form} saving={false} notice={notice} onChange={noop} onSave={noop} onDismissNotice={noop} />);

const publicPage = (isPublished: boolean) =>
  renderToStaticMarkup(
    <PublicPageSection
      isPublished={isPublished}
      publicUrl="https://alttez.test/t/copa-barrio"
      copied={false}
      busy={false}
      notice={null}
      onCopy={noop}
      onPublish={noop}
      onUnpublish={noop}
      onDismissNotice={noop}
    />,
  );

function controlsWithoutLabel(markup: string): string[] {
  const controls = markup.match(/<(input|select|textarea)\b[^>]*>/g) ?? [];
  return controls.filter((tag) => {
    if (/\shidden(=|\s|>)/.test(tag)) return false;
    const id = tag.match(/\sid="([^"]+)"/)?.[1];
    return !id || !new RegExp(`<label[^>]*\\sfor="${id}"`).test(markup);
  });
}

describe("ajustes del torneo", () => {
  it("cada campo de información básica tiene una etiqueta visible enlazada", () => {
    const markup = basic();
    expect(markup.match(/<(input|select)\b/g)).toHaveLength(7);
    expect(controlsWithoutLabel(markup)).toEqual([]);
    expect(markup).not.toContain("aria-label=");
  });

  it("cada campo de detalles tiene una etiqueta y el selector de archivo es un botón visible", () => {
    const markup = renderToStaticMarkup(
      <DetailsSection
        form={form}
        tournament={tournament}
        saving={false}
        uploadingRulebook={false}
        saveNotice={null}
        rulebookNotice={null}
        onChange={noop}
        onSave={noop}
        onRulebookSelect={noop}
        onDismissSaveNotice={noop}
        onDismissRulebookNotice={noop}
      />,
    );
    expect(controlsWithoutLabel(markup)).toEqual([]);
    expect(markup).toContain("Subir reglamento");
    expect(markup).toContain("Aún no has subido el reglamento.");
  });

  it("muestra «Publicado» con el enlace público cuando el torneo está publicado", () => {
    const markup = publicPage(true);
    expect(markup).toContain("Publicado");
    expect(markup).not.toContain("Borrador");
    expect(markup).toContain('value="https://alttez.test/t/copa-barrio"');
    expect(markup).toContain("Copiar enlace");
    expect(markup).toContain("Despublicar torneo");
  });

  it("muestra «Borrador» y la acción de publicar cuando no está publicado", () => {
    const markup = publicPage(false);
    expect(markup).toContain("Borrador");
    expect(markup).toContain("Publicar torneo");
    expect(markup).not.toContain("Copiar enlace");
  });

  it("enlaza el aviso de error de guardado con el botón que lo causó", () => {
    const markup = basic({ tone: "danger", message: "No se pudieron guardar los cambios." });
    expect(markup).toMatch(/role="alert"/);
    expect(markup).toContain("No se pudieron guardar los cambios.");
    const noticeId = markup.match(/<div id="([^"]+)"><div class="[^"]*" data-tone="danger"/)?.[1];
    expect(noticeId).toBeTruthy();
    expect(markup).toMatch(new RegExp(`<button[^>]*aria-describedby="${noticeId}"`));
  });

  it("anuncia el guardado correcto con role status", () => {
    const markup = basic({ tone: "success", message: "Cambios guardados" });
    expect(markup).toMatch(/role="status"[^>]*>.*Cambios guardados/);
  });
});

describe("runAction", () => {
  it("convierte un rechazo del store en un aviso de peligro en vez de perderlo", async () => {
    const notice = await runAction(() => Promise.reject(new Error("offline")), { success: "Listo", failure: "No se pudo guardar." });
    expect(notice).toEqual({ tone: "danger", message: "No se pudo guardar." });
  });

  it("devuelve el aviso de éxito cuando la acción termina", async () => {
    const work = vi.fn().mockResolvedValue(undefined);
    expect(await runAction(work, { success: "Cambios guardados", failure: "x" })).toEqual({ tone: "success", message: "Cambios guardados" });
    expect(work).toHaveBeenCalledOnce();
  });

  it("no avisa cuando la acción no define mensaje de éxito", async () => {
    expect(await runAction(async () => {}, { failure: "x" })).toBeNull();
  });
});
