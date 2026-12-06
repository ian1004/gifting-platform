import { describe, expect, it } from "vitest";
import { daysInMonth, formatDayMonth, isLeapYear } from "./dates";

describe("isLeapYear", () => {
  it("follows the every-4-years rule, except centuries not divisible by 400", () => {
    expect([1996, 2000, 2024].map(isLeapYear)).toEqual([true, true, true]);
    expect([1900, 1997, 2026].map(isLeapYear)).toEqual([false, false, false]);
  });
});

describe("daysInMonth", () => {
  it("knows short and long months", () => {
    expect(daysInMonth(1)).toBe(31);
    expect(daysInMonth(4)).toBe(30);
  });

  it("gives February 29 days without a year, otherwise depending on the year", () => {
    expect(daysInMonth(2)).toBe(29);
    expect(daysInMonth(2, 2024)).toBe(29);
    expect(daysInMonth(2, 2026)).toBe(28);
  });
});

describe("formatDayMonth", () => {
  it("writes the date the British way", () => {
    expect(formatDayMonth({ day: 12, month: 12, year: 1996 })).toBe("12 December");
    expect(formatDayMonth({ day: 12, month: 12, year: 1996 }, { withYear: true })).toBe("12 December 1996");
    expect(formatDayMonth({ day: 3, month: 3 }, { withYear: true })).toBe("3 March");
  });
});
