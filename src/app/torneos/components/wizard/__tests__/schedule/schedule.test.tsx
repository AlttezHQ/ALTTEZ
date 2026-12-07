import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { WizardEstimate, WizardHorario } from "../../../../utils/wizardEstimate";
import { FeasibilityNotice } from "../../steps/schedule/ScheduleFeasibility";
import { addReferee, applyFirstScheduleToAll, removeReferee, toggleScheduleDay } from "../../steps/schedule/scheduleHelpers";

const days: WizardHorario[] = [
  { dia: "Lunes", activo: true, inicio: "09:00", fin: "13:00" },
  { dia: "Martes", activo: false, inicio: "10:00", fin: "14:00" },
];
const estimate: WizardEstimate = {
  categories: [], totalMatches: 0, jornadas: 0, jornadaMatches: [], windows: [], weeklyCapacity: 0,
  activeDaysCount: 0, estimatedWeeks: 2, startDate: "2026-01-01", projectedEndDate: "2026-03-01",
  durationDays: 59, refereeStats: { maxSimultaneousNeeded: 0 }, weekPlan: [], numCanchas: 1, slotMinutes: 60,
};

describe("schedule step behavior", () => {
  it("toggles the chosen day without changing other schedule values", () => {
    expect(toggleScheduleDay(days, "Martes")).toEqual([
      days[0], { ...days[1], activo: true },
    ]);
  });

  it("copies the first active day's times to every day", () => {
    expect(applyFirstScheduleToAll(days)).toEqual(days.map(day => ({ ...day, inicio: "09:00", fin: "13:00" })));
  });

  it("shows an actionable overrun notice when the estimate exceeds the end date", () => {
    const markup = renderToStaticMarkup(<FeasibilityNotice overdue estimate={estimate} hasSuggestions onAdjust={() => undefined} />);
    expect(markup).toContain("El torneo terminaría después de la fecha elegida");
    expect(markup).toContain("Ajustar para que alcance");
  });

  it("formats projected dates and singular counts for people", () => {
    const markup = renderToStaticMarkup(<FeasibilityNotice overdue estimate={estimate} hasSuggestions={false} onAdjust={() => undefined} />);
    expect(markup).toContain("1 mar 2026");
    expect(markup).not.toContain("2026-03-01");
  });

  it("adds trimmed referee names and removes the selected referee", () => {
    const added = addReferee([], "  Mariana López  ");
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({ name: "Mariana López", matches: 0, disponibilidad: "completa" });
    expect(removeReferee(added, added[0].id)).toEqual([]);
  });
});
