import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PageHeader from "../PageHeader";

describe("PageHeader", () => {
  it("renderiza una sola h1 con el título y la ata al id recibido", () => {
    const html = renderToStaticMarkup(<PageHeader titleId="t" title="Mis torneos" description="Administra tus torneos." />);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('id="t"');
    expect(html).toContain("Mis torneos");
  });

  it("marca la última miga como página actual y solo enlaza las anteriores", () => {
    const html = renderToStaticMarkup(
      <PageHeader title="Equipos" breadcrumbs={[{ label: "Torneos", href: "/torneos/lista" }, { label: "Equipos" }]} />,
    );
    expect(html).toContain('href="/torneos/lista"');
    expect(html).toContain('aria-current="page"');
    expect(html.match(/<a /g)).toHaveLength(1);
  });

  it("no renderiza el contenedor de acciones cuando no hay acciones", () => {
    expect(renderToStaticMarkup(<PageHeader title="X" />)).not.toContain("actions");
    expect(renderToStaticMarkup(<PageHeader title="X" actions={<button>Crear</button>} />)).toContain("Crear");
  });
});
