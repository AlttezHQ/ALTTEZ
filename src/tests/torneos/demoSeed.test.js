import { afterEach, describe, expect, it, vi } from "vitest";

describe("datos del modo demo", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function fetchDemo() {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "1");
    const { fetchAllTorneos } = await import("../../app/torneos/services/torneosService");
    return fetchAllTorneos();
  }

  it("carga un torneo completo con la forma que consume el store", async () => {
    const [result, ...rest] = await fetchDemo();

    expect(rest).toEqual([]);
    expect(result.torneo).toMatchObject({ nombre: "Copa Demo ALTTEZ", estado: "activo" });
    expect(result.equipos).toHaveLength(6);
    expect(result.partidos).toHaveLength(15);
    expect(result.categorias).toHaveLength(1);
    expect(result.partidos.every((p) => p.torneoId === result.torneo.id)).toBe(true);
  });

  it("cada partido enfrenta a dos equipos distintos del torneo, una sola vez", async () => {
    const [{ equipos, partidos }] = await fetchDemo();
    const ids = new Set(equipos.map((e) => e.id));
    const pairs = partidos.map((p) => [p.equipoLocalId, p.equipoVisitaId].sort().join("|"));

    for (const p of partidos) {
      expect(ids.has(p.equipoLocalId) && ids.has(p.equipoVisitaId)).toBe(true);
      expect(p.equipoLocalId).not.toBe(p.equipoVisitaId);
    }
    expect(new Set(pairs).size).toBe(partidos.length);
  });

  it("mezcla partidos finalizados con marcador y partidos por jugar", async () => {
    const [{ partidos }] = await fetchDemo();
    const done = partidos.filter((p) => p.status === "COMPLETED");
    const pending = partidos.filter((p) => p.status !== "COMPLETED");

    expect(done.length).toBeGreaterThan(0);
    expect(pending.length).toBeGreaterThan(0);
    expect(done.every((p) => Number.isInteger(p.golesLocal) && Number.isInteger(p.golesVisita))).toBe(true);
    expect(pending.every((p) => p.golesLocal == null)).toBe(true);
  });

  it("fuera de demo no devuelve datos de ejemplo", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const { fetchAllTorneos } = await import("../../app/torneos/services/torneosService");

    await expect(fetchAllTorneos()).resolves.toEqual([]);
  });
});
