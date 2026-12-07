import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AdvancedDisclosure, getFormatChoices, selectFormat } from "../../steps/FormatStep";
import type { CategoryStructure } from "../../state/types";

describe("format choices", () => {
  it.each([
    [4, [6, 7, 3], [3, 4, 2], "todos_contra_todos"],
    [8, [28, 15, 7], [7, 5, 3], "grupos_playoffs"],
    [12, [66, 33, 11], [11, 7, 4], "grupos_playoffs"],
  ])("shows engine consequences for %i teams", (teamCount, matches, rounds, recommendedFormat) => {
    const choices = getFormatChoices(teamCount, { format: "grupos_playoffs" });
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
});
