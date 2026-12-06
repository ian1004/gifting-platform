import { describe, expect, it } from "vitest";
import { validateOccasion, type OccasionValues } from "./occasionForm";

const today = new Date(2026, 11, 6);
const anniversary: OccasionValues = { type: "anniversary", label: "", day: "14", month: "8", year: "1990", repeatsYearly: true };
const oneOff: OccasionValues = { type: "other", label: "Graduation", day: "10", month: "7", year: "2027", repeatsYearly: false };
const errorsOf = (v: OccasionValues) => {
  const r = validateOccasion(v, today);
  return r.ok ? {} : r.errors;
};

describe("validateOccasion", () => {
  it("accepts an anniversary without a name, and always makes it yearly", () => {
    const r = validateOccasion({ ...anniversary, repeatsYearly: false }, today);
    expect(r.ok && r.occasion).toMatchObject({ type: "anniversary", date: { day: 14, month: 8, year: 1990 }, repeatsYearly: true });
    expect(r.ok && "label" in r.occasion).toBe(false);
  });

  it("accepts a future one-off with a name", () => {
    const r = validateOccasion(oneOff, today);
    expect(r.ok && r.occasion).toMatchObject({ type: "other", label: "Graduation", repeatsYearly: false });
  });

  it("needs a name for 'other' and a year for one-offs", () => {
    expect(errorsOf({ ...oneOff, label: " ", year: "" })).toEqual({
      label: "Give it a name, e.g. Graduation.",
      year: "A one-off occasion needs a year.",
    });
  });

  it("rejects a one-off in the past, and a yearly date starting in the future", () => {
    expect(errorsOf({ ...oneOff, year: "2026", month: "12", day: "5" }).year).toBe("That date has already passed.");
    expect(validateOccasion({ ...oneOff, year: "2026", month: "12", day: "6" }, today).ok).toBe(true); // today is fine
    expect(errorsOf({ ...anniversary, year: "2026", month: "12", day: "20" }).year).toMatch(/not in the future/);
  });

  it("checks the day fits the month", () => {
    expect(errorsOf({ ...anniversary, day: "31", month: "9" }).day).toBe("That month only has 30 days.");
    expect(errorsOf({ ...oneOff, day: "29", month: "2", year: "2027" }).day).toMatch(/leap year/);
  });
});
