import { describe, expect, it } from "vitest";
import { estimateRoundRobinMatches } from "../GenerateFixtureModal";

describe("fixture match estimate", () => {
  it("counts every pair once per leg across balanced groups", () => {
    expect(estimateRoundRobinMatches(5, 2, 1)).toBe(4);
    expect(estimateRoundRobinMatches(5, 2, 2)).toBe(8);
  });

  it("does not estimate matches when fewer than two teams are available", () => {
    expect(estimateRoundRobinMatches(1)).toBe(0);
    expect(estimateRoundRobinMatches(0)).toBe(0);
  });
});
