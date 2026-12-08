import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuthContext } from "../../../../../../shared/auth/AuthContext";
import { WizardProvider, useWizard } from "../../WizardProvider";

function ProviderProbe() {
  const { savedAt, isOnline } = useWizard();
  return <output>{savedAt === null ? "Sin guardar" : "Guardado"} · {isOnline ? "Con conexión" : "Sin conexión"}</output>;
}

describe("wizard save and connection state", () => {
  it("exposes an unset save time and the current online state", () => {
    const markup = renderToStaticMarkup(createElement(
      AuthContext.Provider,
      { value: { loadingAuth: false, loadingProfile: false, profile: null, user: null } as unknown as null },
      createElement(WizardProvider, null, createElement(ProviderProbe)),
    ));

    expect(markup).toContain("Sin guardar");
    expect(markup).toContain("Con conexión");
  });
});
