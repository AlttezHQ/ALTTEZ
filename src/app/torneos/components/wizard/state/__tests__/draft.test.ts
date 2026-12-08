import { describe, expect, it } from "vitest";
import { createInitialState } from "../initial";
import { DRAFT_VERSION, parseDraft, serializeDraft } from "../draft";

describe("wizard drafts", () => {
  it("migrates every unversioned v0 numeric step to a stable id", () => {
    const migration = ["basics", "teams", "format", "schedule", "format", "calendar", "calendar"];
    migration.forEach((step, index) => {
      expect(parseDraft(JSON.stringify({ step: index + 1 }))?.step).toBe(step);
    });
  });

  it("migrates v1 legacy steps, including the old format and calendar positions", () => {
    expect(parseDraft(JSON.stringify({ version: 1, step: 5 }))).toMatchObject({ step: "format" });
    expect(parseDraft(JSON.stringify({ version: 1, step: 6 }))).toMatchObject({ step: "calendar" });
    expect(parseDraft(JSON.stringify({ version: 1, step: 7 }))).toMatchObject({ step: "calendar" });
  });

  it("ignores drafts from a newer schema and malformed inputs", () => {
    expect(parseDraft(JSON.stringify({ version: DRAFT_VERSION + 1, step: "basics" }))).toBeNull();
    expect(parseDraft("not JSON")).toBeNull();
    expect(parseDraft("[]")).toBeNull();
  });

  it("defaults unknown saved step ids to basics", () => {
    expect(parseDraft(JSON.stringify({ version: 2, step: "unknown" }))?.step).toBe("basics");
  });

  it("serializes the step id with the versioned draft", () => {
    const state = createInitialState({ nombre: "Copa" });
    state.step = "format";
    state.teams = { a: [{ id: "t1", name: "Lobos" }] };
    const serialized = serializeDraft(state);
    expect(JSON.parse(serialized)).toEqual({
      version: DRAFT_VERSION,
      step: "format",
      data: state.data,
      structures: state.structures,
      teams: state.teams,
      seasonTouched: state.seasonTouched,
    });
    expect(parseDraft(serialized)).toMatchObject({ step: "format", data: { nombre: "Copa" } });
  });
});
