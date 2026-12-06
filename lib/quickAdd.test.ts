import { describe, expect, it } from "vitest";
import { validateQuickAdd, type QuickAddValues } from "./quickAdd";

const today = new Date(2026, 11, 6); // 6 December 2026 (months count from 0 in JavaScript dates)

const valid: QuickAddValues = { name: "Priya", day: "12", month: "12", year: "", relationship: "sibling" };
const check = (changes: Partial<QuickAddValues>) => validateQuickAdd({ ...valid, ...changes }, today);
const errorsOf = (changes: Partial<QuickAddValues>) => {
  const result = check(changes);
  return result.ok ? {} : result.errors;
};

describe("validateQuickAdd", () => {
  it("accepts name, day, month and relationship, with no year", () => {
    expect(check({ name: "  Priya  " })).toEqual({
      ok: true,
      person: { name: "Priya", relationship: "sibling", birthday: { day: 12, month: 12 } },
    });
  });

  it("includes the year when given", () => {
    const result = check({ year: "1996" });
    expect(result.ok && result.person.birthday).toEqual({ day: 12, month: 12, year: 1996 });
  });

  it("requires a name, a month and a relationship", () => {
    const errors = errorsOf({ name: "   ", month: "", relationship: "" });
    expect(Object.keys(errors).sort()).toEqual(["month", "name", "relationship"]);
  });

  it("rejects days that don't exist in the month", () => {
    expect(errorsOf({ day: "31", month: "4" }).day).toBe("That month only has 30 days.");
    expect(errorsOf({ day: "0" }).day).toBeDefined();
    expect(errorsOf({ day: "abc" }).day).toBeDefined();
  });

  it("allows 29 February without a year or in a leap year, but not in other years", () => {
    expect(check({ day: "29", month: "2" }).ok).toBe(true);
    expect(check({ day: "29", month: "2", year: "2000" }).ok).toBe(true);
    expect(errorsOf({ day: "29", month: "2", year: "1997" }).day).toMatch(/leap year/);
  });

  it("rejects odd years and birthdays in the future", () => {
    expect(errorsOf({ year: "96" }).year).toBeDefined();
    expect(errorsOf({ year: "1850" }).year).toBeDefined();
    expect(errorsOf({ year: "2027" }).year).toBeDefined();
    expect(errorsOf({ day: "25", month: "12", year: "2026" }).year).toBe("That date is in the future.");
    expect(check({ day: "1", month: "12", year: "2026" }).ok).toBe(true);
  });
});
