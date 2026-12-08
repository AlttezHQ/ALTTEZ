import { describe, expect, it, vi } from "vitest";
import { saveSettingsForm } from "../settingsFeedback";

const messages = { success: "Cambios guardados", failure: "No se pudieron guardar los cambios." };

describe("saveSettingsForm", () => {
  it("rejects an end date earlier than the start date without saving", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const notice = await saveSettingsForm({ fechaInicio: "2026-06-01", fechaFin: "2026-01-01" }, save, messages);
    expect(save).not.toHaveBeenCalled();
    expect(notice?.tone).toBe("danger");
    expect(notice?.message).toMatch(/fecha de fin/i);
  });

  it.each([
    ["a valid range", "2026-01-01", "2026-06-01"],
    ["a one-day range", "2026-01-01", "2026-01-01"],
    ["no dates yet", "", ""],
  ])("saves %s", async (_label, fechaInicio, fechaFin) => {
    const save = vi.fn().mockResolvedValue(undefined);
    const notice = await saveSettingsForm({ fechaInicio, fechaFin }, save, messages);
    expect(save).toHaveBeenCalledOnce();
    expect(notice).toEqual({ tone: "success", message: "Cambios guardados" });
  });
});
