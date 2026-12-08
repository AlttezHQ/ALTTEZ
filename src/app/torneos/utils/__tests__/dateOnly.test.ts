import { describe, expect, it } from "vitest";
import { estimateProjectedEndDate } from "../tournamentAlgorithms";
import { formatDateOnly, formatDateShort, parseDateOnly } from "../dateOnly";

describe("fechas solo-día del torneo", () => {
  it("parseDateOnly conserva el día de calendario sin importar la zona horaria", () => {
    const date = parseDateOnly("2027-03-01");
    expect([date.getFullYear(), date.getMonth() + 1, date.getDate()]).toEqual([2027, 3, 1]);
  });

  it("formatDateOnly es la inversa de parseDateOnly", () => {
    expect(formatDateOnly(parseDateOnly("2027-12-31"))).toBe("2027-12-31");
  });

  it("estimateProjectedEndDate suma semanas exactas al día de inicio", () => {
    expect(estimateProjectedEndDate("2027-03-01", 2)).toBe("2027-03-15");
    expect(estimateProjectedEndDate("2027-02-20", 1)).toBe("2027-02-27");
  });

  it("formatDateShort muestra el día de calendario en formato corto", () => {
    expect(formatDateShort("2027-03-01")).toBe("1 mar 2027");
    expect(formatDateShort("2026-11-23")).toBe("23 nov 2026");
  });

  it("keeps years below 100 as typed instead of mapping them to the 1900s", () => {
    expect(formatDateOnly(parseDateOnly("0002-03-06"))).toBe("0002-03-06");
    expect(formatDateOnly(parseDateOnly("0202-11-30"))).toBe("0202-11-30");
  });
});
