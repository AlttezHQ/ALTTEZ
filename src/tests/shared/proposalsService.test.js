/**
 * @file proposalsService.test.js
 * @description La respuesta pública a una propuesta pasa por la RPC del servidor
 * y un rechazo del servidor nunca se presenta como firma exitosa.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const rpc = vi.fn();

vi.mock("../../shared/lib/supabase", () => ({
  isSupabaseReady: true,
  supabase: { rpc: (...args) => ({ single: () => rpc(...args) }) },
}));

const { signProposal, sendCounterProposal } = await import("../../shared/services/proposalsService");

const UUID = "11111111-1111-4111-8111-111111111111";

beforeEach(() => rpc.mockReset());

describe("signProposal", () => {
  it("devuelve la fila firmada por el servidor y resuelve el UUID desde un slug", async () => {
    const row = { id: UUID, status: "aceptada" };
    rpc.mockResolvedValue({ data: row, error: null });

    await expect(signProposal(`mi-propuesta--${UUID}`, '{"name":"Ana Perez"}')).resolves.toEqual(row);
    expect(rpc).toHaveBeenCalledWith("respond_to_proposal", {
      p_id: UUID,
      p_status: "aceptada",
      p_signed_name: '{"name":"Ana Perez"}',
    });
  });

  it("propaga el rechazo del servidor en vez de simular la firma", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "proposal_not_open" } });

    await expect(signProposal(UUID, '{"name":"Ana Perez"}')).rejects.toThrow("proposal_not_open");
  });
});

describe("sendCounterProposal", () => {
  it("propaga el rechazo del servidor", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "invalid_counter_text" } });

    await expect(sendCounterProposal(UUID, "texto corto")).rejects.toThrow("invalid_counter_text");
  });
});

describe("propuestas demo", () => {
  it("se firman en memoria sin llamar al servidor", async () => {
    const signed = await signProposal("demo-juan-perez", '{"name":"Ana Perez"}');

    expect(signed.status).toBe("aceptada");
    expect(rpc).not.toHaveBeenCalled();
  });
});
