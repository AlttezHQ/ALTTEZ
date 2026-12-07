import { describe, expect, it } from "vitest";
import { createInitialState } from "../initial";
import { DRAFT_VERSION, parseDraft, serializeDraft } from "../draft";

describe("wizard drafts", () => {
  it("loads and migrates an unversioned v0 draft", () => {
    const parsed = parseDraft(JSON.stringify({ step: 4, data: { nombre: "Copa" }, structures: { a: { format: "liga" } }, teams: { a: [{ id: "t1", name: "Lobos" }] } }));

    expect(parsed).toMatchObject({ step: 4, data: { nombre: "Copa" }, structures: { a: { format: "liga" } }, teams: { a: [{ id: "t1", name: "Lobos" }] } });
  });

  it("rejects a draft written by a newer schema", () => {
    expect(parseDraft(JSON.stringify({ version: DRAFT_VERSION + 1, step: 1 }))).toBeNull();
  });

  it("returns null for malformed JSON and non-object JSON", () => {
    expect(parseDraft("not JSON")).toBeNull();
    expect(parseDraft("[]")).toBeNull();
  });

  it("clamps saved steps to the supported range", () => {
    expect(parseDraft(JSON.stringify({ step: 99 }))?.step).toBe(7);
    expect(parseDraft(JSON.stringify({ step: 0 }))?.step).toBe(1);
  });

  it("serializes a versioned draft while preserving fields readable by the old reader", () => {
    const state = createInitialState({ nombre: "Copa" });
    state.step = 3;
    state.teams = { a: [{ id: "t1", name: "Lobos" }] };
    const serialized = serializeDraft(state);
    const saved = JSON.parse(serialized);

    expect(saved).toEqual({ version: DRAFT_VERSION, step: 3, data: state.data, structures: state.structures, teams: state.teams });
    expect(parseDraft(serialized)).toMatchObject({ step: 3, data: { nombre: "Copa" }, teams: { a: [{ id: "t1", name: "Lobos" }] } });
  });
});
