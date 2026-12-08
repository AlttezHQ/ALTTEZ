import { describe, expect, it } from "vitest";
import { getActiveNavId, getNavHref, getNavItems } from "../navModel";

describe("shell navigation model", () => {
  it("adds phase links only for the tournament category formats that support them", () => {
    const withoutPhases = getNavItems([]).map(({ id }) => id);
    const groups = getNavItems([{ format: "grupos_playoffs" }]).map(({ id }) => id);
    const knockout = getNavItems([{ format: "eliminacion" }]).map(({ id }) => id);

    expect(withoutPhases).not.toContain("grupos");
    expect(withoutPhases).not.toContain("fase_final");
    expect(groups).toContain("grupos");
    expect(groups).toContain("fase_final");
    expect(knockout).not.toContain("grupos");
    expect(knockout).toContain("fase_final");
  });

  it("marks one sidebar section for each supported route shape", () => {
    expect(getActiveNavId("/torneos")).toBe("inicio");
    expect(getActiveNavId("/torneos/lista")).toBe("torneos");
    expect(getActiveNavId("/torneos/crear")).toBe("torneos");
    expect(getActiveNavId("/torneos/demo-torneo-0001/equipos")).toBe("equipos");
    expect(getActiveNavId("/torneos/demo-torneo-0001/grupos")).toBe("grupos");
  });

  it("keeps sub-pages under the nav item that owns them", () => {
    expect(getActiveNavId("/torneos/demo-torneo-0001/programacion")).toBe("fixtures");
    expect(getActiveNavId("/torneos/demo-torneo-0001/publica")).toBe("ajustes");
    expect(getActiveNavId("/torneos/demo-torneo-0001")).toBe("inicio");
  });

  it("marks no section for a route the nav does not know", () => {
    expect(getActiveNavId("/torneos/demo-torneo-0001/desconocida")).toBeNull();
  });

  it("keeps destinations and disabled module state tied to an active tournament", () => {
    expect(getNavHref("inicio", "")).toBe("/torneos");
    expect(getNavHref("torneos", "")).toBe("/torneos/lista");
    expect(getNavHref("equipos", "")).toBeNull();
    expect(getNavHref("fixtures", "demo-torneo-0001")).toBe("/torneos/demo-torneo-0001/fixtures");
  });
});
