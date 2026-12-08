import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ rows: [], upserts: [] }));

vi.mock("../../../../shared/lib/supabase", () => ({
  isSupabaseReady: true,
  supabase: {
    from: (table) => ({
      upsert: async (rows, options = {}) => {
        db.upserts.push({ table, options });
        const key = (options.onConflict ?? "id").split(",");
        for (const row of rows) {
          const at = db.rows.findIndex((stored) => key.every((column) => stored[column] === row[column]));
          if (at >= 0) db.rows[at] = row;
          else db.rows.push(row);
        }
        return { error: null };
      },
    }),
  },
}));

const { saveCategorias } = await import("../torneosService");

const defaultCategory = { id: "general", nombre: "General", teams: 0, format: "liga" };

describe("saveCategorias", () => {
  beforeEach(() => {
    db.rows = [];
    db.upserts = [];
  });

  it("keeps the default category of every tournament", async () => {
    await saveCategorias("t1", [defaultCategory]);
    await saveCategorias("t2", [defaultCategory]);

    expect(db.rows.map((row) => [row.torneo_id, row.id])).toEqual([["t1", "general"], ["t2", "general"]]);
  });

  it("upserts on the tournament-scoped key", async () => {
    await saveCategorias("t1", [defaultCategory]);

    expect(db.upserts).toEqual([{ table: "torneo_categorias", options: { onConflict: "torneo_id,id" } }]);
  });

  it("rewrites only its own tournament's category when saved again", async () => {
    await saveCategorias("t1", [defaultCategory]);
    await saveCategorias("t2", [defaultCategory]);
    await saveCategorias("t2", [{ ...defaultCategory, nombre: "Libre" }]);

    expect(db.rows.map((row) => [row.torneo_id, row.nombre])).toEqual([["t1", "General"], ["t2", "Libre"]]);
  });
});
