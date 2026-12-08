import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../../../../../shared/auth/AuthContext";
import { DRAFT_KEY } from "../../state/draft";
import { WizardProvider, useWizard } from "../../WizardProvider";
import type { WizardContextValue } from "../../WizardProvider";

vi.mock("../../../../../../shared/ui/Toast", () => ({ showToast: vi.fn() }));
vi.mock("../../state/advance", () => ({ evaluateAdvance: () => ({ status: "submit", actions: [] }) }));
vi.mock("../../state/submit", async importOriginal => ({
  ...(await importOriginal<typeof import("../../state/submit")>()),
  submitAtCalendar: async (_store: unknown, _input: unknown, initial: { id?: string } | null, onFinish?: () => void) => {
    if (initial?.id) {
      onFinish?.();
      return { type: "updated" };
    }
    return { type: "created", created: { id: "torneo-new", slug: "nuevo", nombre: "Nuevo" } };
  },
}));

const DRAFT = "Borrador que no se debe borrar";

function createStorage(initial: Record<string, string>) {
  const entries = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => void entries.set(key, value),
    removeItem: (key: string) => void entries.delete(key),
  };
}

function captureWizard(initialData: { id?: string } | null) {
  let wizard: WizardContextValue | undefined;
  const Probe = () => {
    wizard = useWizard();
    return null;
  };
  renderToStaticMarkup(
    <AuthContext.Provider value={{ loadingAuth: false, loadingProfile: false, profile: null, user: null } as unknown as null}>
      <WizardProvider initialData={initialData}><Probe /></WizardProvider>
    </AuthContext.Provider>,
  );
  if (!wizard) throw new Error("wizard context was not captured");
  return wizard;
}

describe("wizard draft ownership", () => {
  const storage = createStorage({ [DRAFT_KEY]: DRAFT });

  beforeEach(() => {
    storage.setItem(DRAFT_KEY, DRAFT);
    vi.stubGlobal("window", { localStorage: storage, location: { origin: "https://alttez.test" }, navigator: { onLine: true }, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("leaves the creation draft untouched when an edit finishes", async () => {
    await captureWizard({ id: "torneo-1" }).advance();
    expect(storage.getItem(DRAFT_KEY)).toBe(DRAFT);
  });

  it("clears the creation draft when a creation succeeds", async () => {
    await captureWizard(null).advance();
    expect(storage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("clears the creation draft when starting over", () => {
    captureWizard(null).startOver();
    expect(storage.getItem(DRAFT_KEY)).toBeNull();
  });
});
