import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { estimateCategory } from "../../../../utils/wizardEstimate";
import { AdvancedDisclosure, getFormatChoices, getLegsControl, selectFormat } from "../../steps/FormatStep";
import type { CategoryStructure } from "../../state/types";

describe("format choices", () => {
  it.each([
    [4, [6, 7, 3], [3, 4, 2], "todos_contra_todos"],
    [8, [28, 15, 7], [7, 5, 3], "grupos_playoffs"],
    [12, [66, 33, 11], [11, 7, 4], "grupos_playoffs"],
  ])("shows engine consequences for %i teams", (teamCount, matches, rounds, recommendedFormat) => {
    const choices = getFormatChoices(teamCount, {});
    expect(choices.map(choice => choice.matches)).toEqual(matches);
    expect(choices.map(choice => choice.rounds)).toEqual(rounds);
    expect(choices.filter(choice => choice.recommended).map(choice => choice.id)).toEqual([recommendedFormat]);
  });

  it("dispatches the selected format as configured", () => {
    const dispatch = vi.fn();
    const structure: CategoryStructure = { format: "grupos_playoffs", groupsCount: 2 };
    selectFormat(dispatch, "general", structure, "eliminacion");
    expect(dispatch).toHaveBeenCalledWith({
      type: "updateStructure",
      id: "general",
      patch: { format: "eliminacion", groupsCount: 2, status: "configured" },
    });
  });

  it("keeps advanced settings collapsed and exposes a native disclosure", () => {
    const markup = renderToStaticMarkup(<AdvancedDisclosure><span>Detalles</span></AdvancedDisclosure>);
    expect(markup).toContain("<details");
    expect(markup).toContain("<summary");
    expect(markup).toContain("aria-hidden=\"true\"");
    expect(markup).not.toContain(" open");
    expect(markup).toContain("Ajustes avanzados");
    expect(markup).toContain("Detalles");



  });

  it("edits the league legs of a hand-added liguilla, and that changes its estimate", () => {
    const structure: CategoryStructure = { format: "liguilla", vueltas: 1, faseFinal: "final", status: "configured" };
    const control = getLegsControl(8, structure);
    const withTwoLegs = { ...structure, [control.field]: 2 };

    expect(control).toMatchObject({ label: "Vueltas", value: 1 });
    expect(estimateCategory("c", 8, withTwoLegs).totalMatches).toBe(2 * estimateCategory("c", 8, structure).totalMatches);
  });

  it("edits the knockout legs of a knockout format", () => {
    const structure: CategoryStructure = { format: "eliminacion", status: "configured" };
    const control = getLegsControl(8, structure);

    expect(control).toMatchObject({ label: "Partidos por eliminatoria", value: 1 });
    expect(estimateCategory("c", 8, { ...structure, [control.field]: 2 }).totalMatches).toBeGreaterThan(estimateCategory("c", 8, structure).totalMatches);
  });
});
