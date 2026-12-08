import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateKnockoutBracket } from "../../utils/knockoutBracket";

const fake = vi.hoisted(() => ({ current: null }));

vi.mock("../../../../shared/lib/supabase", async () => {
  const { createFakeSupabase } = await import("./fakeSupabase.js");
  fake.current = createFakeSupabase({ tables: { torneos: [{ id: "t1", organizador_id: "u1", nombre: "Copa" }] } });
  return { isSupabaseReady: true, supabase: fake.current.supabase };
});

const { savePartidos, fetchAllTorneos } = await import("../torneosService");

const teams = ["a", "b", "c", "d"].map((equipoId, index) => ({ equipoId, seed: index + 1 }));

async function reload() {
  const [tournament] = await fetchAllTorneos();
  return tournament.partidos;
}

describe("persisting a knockout bracket", () => {
  beforeEach(() => {
    fake.current.store.set("torneo_partidos", []);
  });

  it("keeps the leg of every match and its knockout identity across a reload", async () => {
    const bracket = generateKnockoutBracket(teams, { torneoId: "t1", categoriaId: "c1", crossingMethod: "manual", playoffLegs: 2, finalLegs: 2 });

    await savePartidos("t1", bracket);
    const reloaded = await reload();

    const summary = (matches) => matches.map(match => [match.id, match.fase, match.legNumber, match.source]).sort();
    expect(summary(reloaded)).toEqual(summary(bracket));
    expect(reloaded.filter(match => match.fase === "final").map(match => match.legNumber).sort()).toEqual([1, 2]);
  });

  it("reads rows saved before legs were stored as first legs", async () => {
    fake.current.store.set("torneo_partidos", [
      { id: "old-final", torneo_id: "t1", categoria_id: "c1", fase: "final", ronda: 2, orden: 1002, estado: "pendiente" },
      { id: "old-group", torneo_id: "t1", categoria_id: "c1", fase: "grupos", ronda: 1, orden: 1, estado: "pendiente" },
    ]);

    const reloaded = await reload();

    expect(reloaded.map(match => [match.id, match.legNumber, match.source]).sort()).toEqual([
      ["old-final", 1, "knockout"],
      ["old-group", 1, "group"],
    ]);
  });
});

describe("persisting a 32-slot knockout bracket", () => {
  beforeEach(() => {
    fake.current.store.set("torneo_partidos", []);
  });

  it("keeps every phase of a 17-team bracket as knockout across a reload", async () => {
    const seventeen = Array.from({ length: 17 }, (_, index) => ({ equipoId: `t${index + 1}`, seed: index + 1 }));
    const bracket = generateKnockoutBracket(seventeen, { torneoId: "t1", categoriaId: "c1", crossingMethod: "manual" });

    await savePartidos("t1", bracket);
    const reloaded = await reload();

    expect(new Set(reloaded.map(match => match.fase))).toEqual(new Set(["treintaidosavos", "octavos", "cuartos", "semis", "final"]));
    expect(reloaded.every(match => match.source === "knockout")).toBe(true);
  });

  it("reads an opening-round row stored with the column default as knockout", async () => {
    fake.current.store.set("torneo_partidos", [
      { id: "opening", torneo_id: "t1", categoria_id: "c1", fase: "treintaidosavos", ronda: 1, orden: 1000, estado: "pendiente" },
    ]);

    expect((await reload()).map(match => [match.id, match.source])).toEqual([["opening", "knockout"]]);
  });
});
