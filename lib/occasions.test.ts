import { describe, expect, it } from "vitest";
import {
  calendarOccasionDate,
  countdownText,
  daysBetween,
  easterSunday,
  formatCalendarDate,
  nextCalendarOccasion,
  nextPersonalOccasion,
  nextYearly,
  ordinal,
  toCalendarDate,
  upcomingDetail,
  upcomingForPerson,
} from "./occasions";
import { createPerson } from "./people";
import type { PersonalOccasion } from "./types";

const d = (year: number, month: number, day: number) => ({ year, month, day });
const today = d(2026, 12, 6);

describe("daysBetween", () => {
  it("counts whole days, across months, years and the clocks changing", () => {
    expect(daysBetween(today, today)).toBe(0);
    expect(daysBetween(today, d(2026, 12, 25))).toBe(19);
    expect(daysBetween(d(2026, 12, 31), d(2027, 1, 1))).toBe(1);
    expect(daysBetween(d(2027, 3, 27), d(2027, 3, 29))).toBe(2); // clocks go forward 28 March 2027
    expect(daysBetween(d(2027, 10, 30), d(2027, 11, 1))).toBe(2); // clocks go back 31 October 2027
  });
});

describe("toCalendarDate", () => {
  it("uses the local date", () => {
    expect(toCalendarDate(new Date(2026, 11, 6, 23, 59))).toEqual(today);
  });
});

describe("nextYearly", () => {
  it("counts today as today, not next year", () => {
    expect(nextYearly({ day: 6, month: 12 }, today)).toEqual(d(2026, 12, 6));
  });
  it("rolls over to next year once the date has passed", () => {
    expect(nextYearly({ day: 5, month: 12 }, today)).toEqual(d(2027, 12, 5));
    expect(nextYearly({ day: 3, month: 3 }, today)).toEqual(d(2027, 3, 3));
  });
  it("puts 29 February on 28 February in non-leap years, and on the 29th in leap years", () => {
    expect(nextYearly({ day: 29, month: 2 }, today)).toEqual(d(2027, 2, 28));
    expect(nextYearly({ day: 29, month: 2 }, d(2027, 6, 1))).toEqual(d(2028, 2, 29));
  });
});

describe("calendar occasions", () => {
  it("knows Easter (checked against published dates)", () => {
    expect(easterSunday(2026)).toEqual(d(2026, 4, 5));
    expect(easterSunday(2027)).toEqual(d(2027, 3, 28));
    expect(easterSunday(2028)).toEqual(d(2028, 4, 16));
  });

  it("puts UK Mother's Day three weeks before Easter", () => {
    expect(calendarOccasionDate("mothers-day", 2026)).toEqual(d(2026, 3, 15));
    expect(calendarOccasionDate("mothers-day", 2027)).toEqual(d(2027, 3, 7));
  });

  it("puts Father's Day on the third Sunday in June", () => {
    expect(calendarOccasionDate("fathers-day", 2026)).toEqual(d(2026, 6, 21));
    expect(calendarOccasionDate("fathers-day", 2027)).toEqual(d(2027, 6, 20));
    expect(calendarOccasionDate("fathers-day", 2029)).toEqual(d(2029, 6, 17)); // June starts on a Friday
  });

  it("finds the next Christmas, Eid and Diwali", () => {
    expect(nextCalendarOccasion("christmas", today)).toEqual(d(2026, 12, 25));
    expect(nextCalendarOccasion("eid-al-fitr", today)).toEqual(d(2027, 3, 9));
    expect(nextCalendarOccasion("diwali", today)).toEqual(d(2027, 10, 29)); // 2026's was 8 Nov
  });

  it("returns null beyond the lunar date table, rather than guessing", () => {
    expect(calendarOccasionDate("diwali", 2031)).toBeNull();
    expect(nextCalendarOccasion("diwali", d(2030, 12, 1))).toBeNull();
  });
});

describe("nextPersonalOccasion", () => {
  const occasion = (o: Partial<PersonalOccasion>): PersonalOccasion => ({
    id: "o1",
    type: "other",
    date: { day: 10, month: 7, year: 2027 },
    repeatsYearly: false,
    ...o,
  });

  it("shows a future one-off and hides it once it's passed", () => {
    expect(nextPersonalOccasion(occasion({}), today)).toEqual(d(2027, 7, 10));
    expect(nextPersonalOccasion(occasion({ date: { day: 1, month: 12, year: 2026 } }), today)).toBeNull();
  });

  it("repeats yearly occasions", () => {
    const anniversary = occasion({ type: "anniversary", repeatsYearly: true, date: { day: 14, month: 8, year: 1990 } });
    expect(nextPersonalOccasion(anniversary, today)).toEqual(d(2027, 8, 14));
  });
});

describe("upcomingForPerson", () => {
  const mum = {
    ...createPerson({ name: "Mum", relationship: "parent", birthday: { day: 21, month: 6, year: 1965 } }),
    occasions: [
      { id: "a", type: "anniversary", label: "Mum & Dad", date: { day: 14, month: 8, year: 1990 }, repeatsYearly: true },
      { id: "g", type: "other", label: "Retirement do", date: { day: 1, month: 1, year: 2026 }, repeatsYearly: false },
    ] satisfies PersonalOccasion[],
  };
  const lists = [
    { id: "l1", name: "Christmas", personIds: [mum.id], occasion: "christmas" as const },
    { id: "l2", name: "Family Christmas", personIds: [mum.id], occasion: "christmas" as const },
    { id: "l3", name: "Mother's Day", personIds: [mum.id], occasion: "mothers-day" as const },
    { id: "l4", name: "Diwali", personIds: ["someone-else"], occasion: "diwali" as const },
    { id: "l5", name: "Family", personIds: [mum.id] },
  ];

  it("lists birthday, repeating personal dates and their lists' occasions, soonest first", () => {
    const upcoming = upcomingForPerson(mum, lists, today);
    expect(upcoming.map((u) => [u.label, u.daysUntil])).toEqual([
      ["Christmas", 19],
      ["Mother's Day", 91],
      ["Birthday", 197],
      ["Mum & Dad", 251],
    ]);
  });

  it("adds age and anniversary details", () => {
    const upcoming = upcomingForPerson(mum, lists, today);
    expect(upcoming.find((u) => u.label === "Birthday")?.turning).toBe(62);
    expect(upcomingDetail(upcoming.find((u) => u.label === "Mum & Dad")!)).toBe("37th anniversary");
  });
});

describe("words for the screen", () => {
  it("writes countdowns, dates and ordinals", () => {
    expect([0, 1, 19].map(countdownText)).toEqual(["Today", "Tomorrow", "In 19 days"]);
    expect(formatCalendarDate(d(2026, 12, 12))).toBe("Sat 12 Dec");
    expect(formatCalendarDate(d(2027, 3, 9), { withYear: true })).toBe("Tue 9 Mar 2027");
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(ordinal)).toEqual([
      "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "101st", "111th",
    ]);
  });
});
