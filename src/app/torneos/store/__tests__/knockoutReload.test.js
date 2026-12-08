import { beforeEach, describe, expect, it, vi } from "vitest";
import { generarFixture } from "../../utils/fixturesEngine";

const fake = vi.hoisted(() => ({ current: null }));

vi.mock("../../../../shared/lib/supabase", async () => {
  const { createFakeSupabase } = await import("../../services/__tests__/fakeSupabase.js");
  fake.current = createFakeSupabase({ tables: { torneos: [{ id: "t1", organizador_id: "u1", nombre: "Copa" }] } });
  return { isSupabaseReady: true, supabase: fake.current.supabase };
});
vi.mock("../../../../shared/ui/Toast", () => ({ showToast: () => {} }));

const { useTorneosStore } = await import("../useTorneosStore");

const knockoutOfCategory = (state) =>
  state.partidos.filter(match => match.torneoId === "t1" && match.categoriaId === "c1" && match.source === "knockout");

describe("a generated two-leg final", () => {
  beforeEach(() => {
    fake.current.store.set("torneo_partidos", []);
    useTorneosStore.setState({ partidos: [], torneos: [], equipos: [], categorias: [] });
  });

  it("is still listed as the knockout stage, with both legs, after the module is reloaded", async () => {
    const bracket = generarFixture({ id: "t1", categoriaId: "c1", formato: "eliminacion", finalLegs: 2 }, [{ id: "a" }, { id: "b" }]);
    await useTorneosStore.getState().setPartidos("t1", bracket);
    expect(knockoutOfCategory(useTorneosStore.getState()).map(match => match.legNumber).sort()).toEqual([1, 2]);

    useTorneosStore.setState({ partidos: [] });
    await useTorneosStore.getState().loadTorneosFromSupabase();

    const finals = knockoutOfCategory(useTorneosStore.getState()).filter(match => match.fase === "final");
    expect(finals.map(match => match.legNumber).sort()).toEqual([1, 2]);
  });
});
