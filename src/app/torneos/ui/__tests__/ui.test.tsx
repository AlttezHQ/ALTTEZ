import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Dialog as RadixDialog } from "radix-ui";
import { Badge, Button, Checkbox, EmptyState, Field, Input, NativeSelect, Notice, Switch, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Tabs, TabsContent, TabsList, TabsTrigger, Textarea } from "..";
import { DialogPanel } from "../Dialog";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

function attr(markup: string, tag: string, name: string): string | undefined {
  const opening = markup.match(new RegExp(`<${tag}\\b[^>]*>`))?.[0] ?? "";
  return opening.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

describe("Field", () => {
  it("links label, hint and error to the control", () => {
    const markup = html(
      <Field label="Nombre" hint="Así lo verán los equipos." error="Escribe un nombre." required>
        <Input />
      </Field>,
    );
    const id = attr(markup, "input", "id");
    expect(id).toBeTruthy();
    expect(attr(markup, "label", "for")).toBe(id);
    expect(attr(markup, "input", "aria-invalid")).toBe("true");
    expect(attr(markup, "input", "required")).toBeDefined();
    const describedBy = attr(markup, "input", "aria-describedby")?.split(" ") ?? [];
    expect(describedBy).toHaveLength(2);
    for (const ref of describedBy) expect(markup).toContain(`id="${ref}"`);
    expect(markup).toMatch(/role="alert"[^>]*>.*Escribe un nombre\./);
  });

  it("does not mark the control invalid without an error", () => {
    const markup = html(<Field label="Nombre"><Input /></Field>);
    expect(attr(markup, "input", "aria-invalid")).toBeUndefined();
    expect(attr(markup, "input", "aria-describedby")).toBeUndefined();
  });

  it("wires textarea and select through the same field", () => {
    const markup = html(
      <>
        <Field label="Notas" error="Falta">
          <Textarea />
        </Field>
        <Field label="Categoría" hint="Elige una">
          <NativeSelect><option>Libre</option></NativeSelect>
        </Field>
      </>,
    );
    expect(attr(markup, "textarea", "aria-invalid")).toBe("true");
    expect(attr(markup, "select", "aria-describedby")).toBeTruthy();
  });

  it("hands the wiring to a render-prop child", () => {
    const markup = html(
      <Field label="Cupos" error="Fuera de rango">
        {(control) => <input {...control} type="number" />}
      </Field>,
    );
    expect(attr(markup, "input", "id")).toBe(attr(markup, "label", "for"));
    expect(attr(markup, "input", "aria-invalid")).toBe("true");
  });

  it("shows the character count of a textarea", () => {
    const markup = html(<Textarea maxLength={160} showCount defaultValue="Hola" />);
    expect(markup).toContain("4 / 160");
    expect(attr(markup, "textarea", "aria-describedby")).toBeTruthy();
  });
});

describe("Button", () => {
  it("is busy and not clickable while loading", () => {
    const markup = html(<Button loading>Guardar</Button>);
    expect(attr(markup, "button", "aria-busy")).toBe("true");
    expect(attr(markup, "button", "disabled")).toBeDefined();
    expect(markup).toContain("Guardar");
  });

  it("defaults to type button and is idle otherwise", () => {
    const markup = html(<Button>Guardar</Button>);
    expect(attr(markup, "button", "type")).toBe("button");
    expect(attr(markup, "button", "aria-busy")).toBeUndefined();
    expect(attr(markup, "button", "disabled")).toBeUndefined();
  });

  it("renders a link with aria-disabled instead of a disabled attribute when asChild", () => {
    const markup = html(
      <Button asChild disabled leadingIcon={<svg />}>
        <a href="/x">Ir</a>
      </Button>,
    );
    expect(markup).toMatch(/^<a /);
    expect(attr(markup, "a", "aria-disabled")).toBe("true");
    expect(attr(markup, "a", "disabled")).toBeUndefined();
    expect(markup).toContain("Ir");
  });
});

describe("Badge", () => {
  it.each(["neutral", "success", "warning", "danger", "info", "signature"] as const)("renders text and a non-text marker for %s", (tone) => {
    const markup = html(<Badge tone={tone}>Estado</Badge>);
    expect(markup).toContain("Estado");
    expect(markup).toContain('aria-hidden="true"');
  });
});

describe("Notice", () => {
  it.each([
    ["info", "status"],
    ["success", "status"],
    ["warning", "alert"],
    ["danger", "alert"],
  ] as const)("%s uses role %s", (tone, role) => {
    const markup = html(<Notice tone={tone}>Mensaje</Notice>);
    expect(attr(markup, "div", "role")).toBe(role);
    expect(markup).toContain("Mensaje");
  });

  it("offers a labelled dismiss button only when dismissible", () => {
    expect(html(<Notice>Texto</Notice>)).not.toContain("<button");
    expect(html(<Notice onDismiss={() => {}}>Texto</Notice>)).toContain('aria-label="Cerrar aviso"');
  });
});

describe("Checkbox and Switch", () => {
  it("label the control and link the error", () => {
    for (const markup of [
      html(<Checkbox label="Acepto" error="Obligatorio" />),
      html(<Switch label="Acepto" error="Obligatorio" />),
    ]) {
      const id = attr(markup, "button", "id");
      expect(attr(markup, "label", "for")).toBe(id);
      expect(attr(markup, "button", "aria-invalid")).toBe("true");
      expect(attr(markup, "button", "aria-describedby")).toBeTruthy();
      expect(markup).toContain("Obligatorio");
    }
  });

  it("expose the right roles and checked state", () => {
    expect(attr(html(<Checkbox label="A" defaultChecked />), "button", "role")).toBe("checkbox");
    expect(attr(html(<Checkbox label="A" defaultChecked />), "button", "aria-checked")).toBe("true");
    expect(attr(html(<Switch label="A" />), "button", "role")).toBe("switch");
    expect(attr(html(<Switch label="A" />), "button", "aria-checked")).toBe("false");
  });
});

describe("Dialog", () => {
  it("renders its title, description and a labelled close button", () => {
    const markup = html(
      <RadixDialog.Root open>
        <DialogPanel title="Cerrar inscripciones" description="Los equipos ya no podrán registrarse.">
          <p>Contenido</p>
        </DialogPanel>
      </RadixDialog.Root>,
    );
    expect(markup).toContain("Cerrar inscripciones");
    expect(markup).toContain("Los equipos ya no podrán registrarse.");
    expect(markup).toContain('aria-label="Cerrar"');
    expect(attr(markup, "div", "role")).toBe("dialog");
  });

  it("drops the close button when not dismissible", () => {
    const markup = html(
      <RadixDialog.Root open>
        <DialogPanel title="Guardando" description="Espera un momento." dismissible={false} />
      </RadixDialog.Root>,
    );
    expect(markup).not.toContain('aria-label="Cerrar"');
  });
});

describe("Tabs", () => {
  it("marks the active tab and shows only its panel", () => {
    const markup = html(
      <Tabs defaultValue="b">
        <TabsList aria-label="Secciones">
          <TabsTrigger value="a">Uno</TabsTrigger>
          <TabsTrigger value="b">Dos</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel uno</TabsContent>
        <TabsContent value="b">Panel dos</TabsContent>
      </Tabs>,
    );
    expect(markup).toContain('aria-label="Secciones"');
    expect(markup).toMatch(/aria-selected="true"[^>]*data-state="active"[^>]*>Dos/);
    expect(markup).toContain("Panel dos");
    expect(markup).not.toContain("Panel uno");
  });
});

describe("EmptyState", () => {
  it("renders the title, the next step and the action", () => {
    const markup = html(
      <EmptyState title="Aún no hay equipos" description="Invita a los equipos." action={<button>Agregar equipo</button>} headingLevel={2} />,
    );
    expect(markup).toMatch(/<h2[^>]*>Aún no hay equipos<\/h2>/);
    expect(markup).toContain("Invita a los equipos.");
    expect(markup).toContain("Agregar equipo");
  });
});

describe("Table", () => {
  it("wraps the table in a labelled, focusable scroll region", () => {
    const markup = html(
      <Table aria-label="Posiciones">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Equipo</TableHeaderCell>
            <TableHeaderCell numeric>Pts</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeaderCell scope="row">Norte</TableHeaderCell>
            <TableCell numeric>16</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(attr(markup, "div", "role")).toBe("region");
    expect(attr(markup, "div", "aria-label")).toBe("Posiciones");
    expect(attr(markup, "div", "tabindex")).toBe("0");
    expect(markup).toContain('scope="col"');
    expect(markup).toContain('scope="row"');
  });
});
