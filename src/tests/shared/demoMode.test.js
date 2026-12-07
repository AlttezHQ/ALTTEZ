import { afterEach, describe, expect, it, vi } from "vitest";

async function loadDemoMode({ nodeEnv, flag }) {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", nodeEnv);
  vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", flag);
  return import("../../shared/lib/demoMode");
}

describe("isDemoMode", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("se activa solo en desarrollo con la bandera explicita", async () => {
    expect((await loadDemoMode({ nodeEnv: "development", flag: "1" })).isDemoMode).toBe(true);
  });

  it("nunca se activa en produccion, aunque la bandera este puesta", async () => {
    expect((await loadDemoMode({ nodeEnv: "production", flag: "1" })).isDemoMode).toBe(false);
  });

  it("no se activa en desarrollo sin la bandera", async () => {
    expect((await loadDemoMode({ nodeEnv: "development", flag: "" })).isDemoMode).toBe(false);
    expect((await loadDemoMode({ nodeEnv: "development", flag: "true" })).isDemoMode).toBe(false);
  });

  it("en demo no se crea el cliente de Supabase aunque haya credenciales", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "1");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");

    const { isSupabaseReady, supabase } = await import("../../shared/lib/supabase");

    expect(isSupabaseReady).toBe(false);
    expect(supabase).toBeNull();
  });
});
