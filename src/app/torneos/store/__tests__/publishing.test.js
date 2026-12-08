import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../services/torneosService", () => ({ saveTorneo: vi.fn() }));
vi.mock("../../../../shared/ui/Toast", () => ({ showToast: vi.fn() }));

const { saveTorneo } = await import("../../services/torneosService");
const { useTorneosStore } = await import("../useTorneosStore");

const draftTournament = { id: "t1", nombre: "Copa", estado: "borrador", publicado: false, updatedAt: "2027-01-01T00:00:00.000Z" };
const current = () => useTorneosStore.getState().torneos.find(t => t.id === "t1");

describe("publishing a tournament", () => {
  beforeEach(() => {
    saveTorneo.mockReset();
    useTorneosStore.setState({ torneos: [draftTournament] });
  });

  it("stays published when the remote save succeeds", async () => {
    saveTorneo.mockResolvedValue({ ok: true });
    await useTorneosStore.getState().publicarTorneo("t1");
    expect(current()).toMatchObject({ publicado: true, estado: "activo" });
    expect(saveTorneo).toHaveBeenCalledWith(expect.objectContaining({ id: "t1", publicado: true }));
  });

  it("rejects and reverts to the draft when the remote save reports an error", async () => {
    saveTorneo.mockResolvedValue({ ok: false, error: { message: "new row violates row-level security policy" } });
    await expect(useTorneosStore.getState().publicarTorneo("t1")).rejects.toBeDefined();
    expect(current()).toEqual(draftTournament);
  });

  it("rejects and reverts to the draft when the remote save throws", async () => {
    saveTorneo.mockRejectedValue(new Error("network down"));
    await expect(useTorneosStore.getState().publicarTorneo("t1")).rejects.toThrow("network down");
    expect(current()).toEqual(draftTournament);
  });

  it("joins a repeated publish instead of racing its rollback", async () => {
    let finish;
    saveTorneo.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    const first = useTorneosStore.getState().publicarTorneo("t1");
    const second = useTorneosStore.getState().publicarTorneo("t1");
    finish({ ok: true });
    await Promise.all([first, second]);
    expect(saveTorneo).toHaveBeenCalledTimes(1);
    expect(current()).toMatchObject({ publicado: true });
  });

  it("allows publishing again after a failed attempt", async () => {
    saveTorneo.mockRejectedValueOnce(new Error("network down")).mockResolvedValueOnce({ ok: true });
    await expect(useTorneosStore.getState().publicarTorneo("t1")).rejects.toThrow("network down");
    await useTorneosStore.getState().publicarTorneo("t1");
    expect(current()).toMatchObject({ publicado: true });
  });

  it("publishes locally when Supabase is not configured", async () => {
    saveTorneo.mockResolvedValue({ ok: false });
    await useTorneosStore.getState().publicarTorneo("t1");
    expect(current()).toMatchObject({ publicado: true });
  });
});
