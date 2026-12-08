import { describe, expect, it } from "vitest";
import { dateRangeError } from "../scheduleValidation";

const INVALID = "Las fechas no son válidas.";
const ORDER = "La fecha de fin debe ser posterior a la fecha de inicio.";

describe("dateRangeError", () => {
  it("accepts an ordered range and a one-day tournament", () => {
    expect(dateRangeError("2027-03-01", "2027-03-15")).toBeNull();
    expect(dateRangeError("2027-03-01", "2027-03-01")).toBeNull();
  });

  it("accepts the end of a leap February", () => {
    expect(dateRangeError("2028-02-01", "2028-02-29")).toBeNull();
  });

  it("rejects an end before the start", () => {
    expect(dateRangeError("2027-03-02", "2027-03-01")).toBe(ORDER);
  });

  it.each([
    ["2027-03-01", "2027-02-30"],
    ["2027-02-29", "2027-03-15"],
    ["2027-03-01", "2027-13-01"],
    ["2027-04-31", "2027-05-10"],
    ["not-a-date", "2027-03-01"],
  ])("rejects the impossible dates %s and %s", (inicio, fin) => {
    expect(dateRangeError(inicio, fin)).toBe(INVALID);
  });

  it("compares timestamp dates by their calendar day", () => {
    expect(dateRangeError("2027-03-01T00:00:00+00:00", "2027-03-01T00:00:00+00:00")).toBeNull();
    expect(dateRangeError("2027-03-02T00:00:00+00:00", "2027-03-01T00:00:00+00:00")).toBe(ORDER);
  });

  it("ignores a range with a missing date", () => {
    expect(dateRangeError("", "2027-03-01")).toBeNull();
    expect(dateRangeError("2027-03-01", null)).toBeNull();
  });
});
