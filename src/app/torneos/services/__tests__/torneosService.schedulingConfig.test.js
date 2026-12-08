import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ tables: {} }));

vi.mock("../../../../shared/lib/demoMode", () => ({ isDemoMode: false }));
vi.mock("../../../../shared/lib/supabase", () => ({
  isSupabaseReady: true,
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: "owner-1" } }, error: null }) },
    from: (table) => ({
      upsert: async (rows) => {
        const stored = (db.tables[table] ??= []);
        for (const row of Array.isArray(rows) ? rows : [rows]) {
          const at = stored.findIndex((existing) => existing.id === row.id);
          const copy = JSON.parse(JSON.stringify(row));
          if (at >= 0) stored[at] = copy;
          else stored.push(copy);
        }
        return { error: null };
      },
      select: () => ({
        eq: async (column, value) => ({ data: (db.tables[table] ?? []).filter((row) => row[column] === value), error: null }),
      }),
    }),
  },
}));

const { saveTorneo, fetchAllTorneos } = await import("../torneosService");

const schedulingConfig = {
  diasDisponibles: [6, 0],
  horaInicio: "09:00",
  horaFin: "20:00",
  duracionMin: 60,
  margenMin: 10,
  descansoDias: 2,
  maxPartidosDia: 3,
  horariosPorDia: [
    { dia: 6, inicio: "17:00", fin: "20:00" },
    { dia: 0, inicio: "09:00", fin: "12:00" },
  ],
};
const torneo = (overrides = {}) => ({ id: "t1", nombre: "Copa", estado: "borrador", publicado: false, ...overrides });
const reloaded = async () => (await fetchAllTorneos())[0].torneo;

describe("tournament scheduling config persistence", () => {
  beforeEach(() => {
    db.tables = {};
  });

  it("rehydrates the scheduling config it saved", async () => {
    await saveTorneo(torneo({ schedulingConfig }));

    expect((await reloaded()).schedulingConfig).toEqual(schedulingConfig);
  });

  it("keeps a missing scheduling config as null", async () => {
    await saveTorneo(torneo({ schedulingConfig: null }));
    expect((await reloaded()).schedulingConfig).toBeNull();

    await saveTorneo(torneo({ id: "t2" }));
    expect((await fetchAllTorneos()).find(({ torneo: t }) => t.id === "t2").torneo.schedulingConfig).toBeNull();
  });

  it("replaces the stored config when the tournament is saved again", async () => {
    await saveTorneo(torneo({ schedulingConfig }));
    const edited = { ...schedulingConfig, horariosPorDia: [{ dia: 1, inicio: "13:00", fin: "14:00" }], diasDisponibles: [1] };
    await saveTorneo(torneo({ schedulingConfig: edited }));

    expect((await reloaded()).schedulingConfig).toEqual(edited);
  });
});
