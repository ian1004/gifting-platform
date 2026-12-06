/*
  Date maths for occasions: when is each one next, and how many days until then.

  We work with plain calendar dates ({ year, month, day }) rather than JavaScript Date objects,
  because a Date is a moment in time and clocks changing (BST ↔ GMT) or time zones can make
  "days until" come out one off. "Today" is always the user's own local date.
*/
import { MONTH_NAMES } from "./dates";
import type { CalendarOccasion, DayMonth, Id, OccasionRef, PeopleList, Person, PersonalOccasion } from "./types";

/** A specific day, e.g. { year: 2026, month: 12, day: 25 }. month is 1–12. */
export type CalendarDate = { year: number; month: number; day: number };

/** Today's date (or any Date's date) in the user's own time zone. */
export function toCalendarDate(date: Date): CalendarDate {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

// Counts days since 1970 using UTC, which has no clock changes, so every day is exactly one step.
function dayNumber(date: CalendarDate): number {
  return Date.UTC(date.year, date.month - 1, date.day) / 86_400_000;
}

/** Days from one date to another: 0 = same day, 1 = tomorrow. */
export function daysBetween(from: CalendarDate, to: CalendarDate): number {
  return Math.round(dayNumber(to) - dayNumber(from));
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * A day and month in a given year. A 29 February birthday falls on 28 February in
 * non-leap years (the common choice for celebrating; it also keeps reminders early, not late).
 */
export function inYear(date: Pick<DayMonth, "day" | "month">, year: number): CalendarDate {
  if (date.month === 2 && date.day === 29 && !isLeapYear(year)) return { year, month: 2, day: 28 };
  return { year, month: date.month, day: date.day };
}

/** The next time a yearly date comes round: today if it's today, otherwise this year or next. */
export function nextYearly(date: Pick<DayMonth, "day" | "month">, today: CalendarDate): CalendarDate {
  const thisYear = inYear(date, today.year);
  return daysBetween(today, thisYear) >= 0 ? thisYear : inYear(date, today.year + 1);
}

// ---------------------------------------------------------------------------
// Calendar occasions (same date for everyone)
// ---------------------------------------------------------------------------

/** Easter Sunday for a year (the "anonymous Gregorian" method, accurate for any modern year). */
export function easterSunday(year: number): CalendarDate {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { year, month, day };
}

function addDays(date: CalendarDate, days: number): CalendarDate {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/** Day of the week: 0 = Sunday … 6 = Saturday. */
function weekday(date: CalendarDate): number {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
}

/** UK Father's Day: the third Sunday in June. */
function thirdSundayOfJune(year: number): CalendarDate {
  const first: CalendarDate = { year, month: 6, day: 1 };
  const firstSunday = 1 + ((7 - weekday(first)) % 7);
  return { year, month: 6, day: firstSunday + 14 };
}

/*
  Eid and Diwali follow lunar calendars, so there's no simple formula. These are the most widely
  published expected dates. Eid depends on the moon being sighted, and UK communities may
  celebrate a day later; Diwali can also differ by a day in the UK.
  ⚠️ Check and extend this table once a year (it currently ends at 2030).
*/
const LUNAR_DATES: Record<"eid-al-fitr" | "eid-al-adha" | "diwali", Record<number, [month: number, day: number]>> = {
  "eid-al-fitr": { 2026: [3, 20], 2027: [3, 9], 2028: [2, 26], 2029: [2, 14], 2030: [2, 4] },
  "eid-al-adha": { 2026: [5, 27], 2027: [5, 16], 2028: [5, 5], 2029: [4, 24], 2030: [4, 13] },
  diwali: { 2026: [11, 8], 2027: [10, 29], 2028: [10, 17], 2029: [11, 5], 2030: [10, 26] },
};

/** Occasions whose dates are predictions that may move by a day. */
export const APPROXIMATE_OCCASIONS: readonly CalendarOccasion[] = ["eid-al-fitr", "eid-al-adha", "diwali"];

/** The date of a calendar occasion in a given year, or null if we don't know it yet. */
export function calendarOccasionDate(occasion: CalendarOccasion, year: number): CalendarDate | null {
  switch (occasion) {
    case "christmas":
      return { year, month: 12, day: 25 };
    case "valentines":
      return { year, month: 2, day: 14 };
    case "mothers-day":
      // UK Mothering Sunday: three weeks before Easter Sunday.
      return addDays(easterSunday(year), -21);
    case "fathers-day":
      return thirdSundayOfJune(year);
    case "eid-al-fitr":
    case "eid-al-adha":
    case "diwali": {
      const known = LUNAR_DATES[occasion][year];
      return known ? { year, month: known[0], day: known[1] } : null;
    }
  }
}

/** The next date of a calendar occasion (today counts), or null if it's beyond our table. */
export function nextCalendarOccasion(occasion: CalendarOccasion, today: CalendarDate): CalendarDate | null {
  const thisYear = calendarOccasionDate(occasion, today.year);
  if (thisYear && daysBetween(today, thisYear) >= 0) return thisYear;
  return calendarOccasionDate(occasion, today.year + 1);
}

// ---------------------------------------------------------------------------
// Personal occasions
// ---------------------------------------------------------------------------

/** The next date of a personal occasion, or null if it's a one-off that has already happened. */
export function nextPersonalOccasion(occasion: PersonalOccasion, today: CalendarDate): CalendarDate | null {
  if (occasion.repeatsYearly) return nextYearly(occasion.date, today);
  if (occasion.date.year === undefined) return null;
  const once = inYear(occasion.date, occasion.date.year);
  return daysBetween(today, once) >= 0 ? once : null;
}

export function personalOccasionLabel(occasion: PersonalOccasion): string {
  return occasion.label?.trim() || (occasion.type === "anniversary" ? "Anniversary" : "Occasion");
}

// ---------------------------------------------------------------------------
// Everything coming up for one person
// ---------------------------------------------------------------------------

export const CALENDAR_OCCASION_LABELS: Record<CalendarOccasion, string> = {
  christmas: "Christmas",
  valentines: "Valentine's Day",
  "mothers-day": "Mother's Day",
  "fathers-day": "Father's Day",
  "eid-al-fitr": "Eid al-Fitr",
  "eid-al-adha": "Eid al-Adha",
  diwali: "Diwali",
};

export type Upcoming = {
  /** Unique within one person's list; handy as a React key. */
  key: string;
  personId: Id;
  occasion: OccasionRef;
  label: string;
  date: CalendarDate;
  daysUntil: number;
  /** Birthdays with a known year: the age they turn. */
  turning?: number;
  /** Anniversaries with a known start year: e.g. 25 for a 25th anniversary. */
  years?: number;
  /** true for Eid and Diwali, whose dates may move by a day. */
  approximate?: boolean;
};

/**
 * Every occasion coming up for a person, soonest first: their birthday, their personal dates,
 * and calendar occasions from any lists they're in (each once, even if in several such lists).
 */
export function upcomingForPerson(person: Person, lists: PeopleList[], today: CalendarDate): Upcoming[] {
  const result: Upcoming[] = [];

  const birthday = nextYearly(person.birthday, today);
  result.push({
    key: "birthday",
    personId: person.id,
    occasion: { kind: "birthday" },
    label: "Birthday",
    date: birthday,
    daysUntil: daysBetween(today, birthday),
    turning: person.birthday.year === undefined ? undefined : birthday.year - person.birthday.year,
  });

  for (const occasion of person.occasions) {
    const date = nextPersonalOccasion(occasion, today);
    if (!date) continue;
    const years =
      occasion.type === "anniversary" && occasion.repeatsYearly && occasion.date.year !== undefined
        ? date.year - occasion.date.year
        : undefined;
    result.push({
      key: `personal-${occasion.id}`,
      personId: person.id,
      occasion: { kind: "personal", occasionId: occasion.id },
      label: personalOccasionLabel(occasion),
      date,
      daysUntil: daysBetween(today, date),
      years: years && years > 0 ? years : undefined,
    });
  }

  const calendarOccasions = new Set(
    lists.filter((l) => l.occasion && l.personIds.includes(person.id)).map((l) => l.occasion!),
  );
  for (const occasion of calendarOccasions) {
    const date = nextCalendarOccasion(occasion, today);
    if (!date) continue;
    result.push({
      key: `calendar-${occasion}`,
      personId: person.id,
      occasion: { kind: "calendar", occasion },
      label: CALENDAR_OCCASION_LABELS[occasion],
      date,
      daysUntil: daysBetween(today, date),
      approximate: APPROXIMATE_OCCASIONS.includes(occasion) || undefined,
    });
  }

  return result.sort((a, b) => a.daysUntil - b.daysUntil);
}

// ---------------------------------------------------------------------------
// Words for the screen
// ---------------------------------------------------------------------------

/** "Today", "Tomorrow", "In 6 days". */
export function countdownText(daysUntil: number): string {
  if (daysUntil === 0) return "Today";
  if (daysUntil === 1) return "Tomorrow";
  return `In ${daysUntil} days`;
}

/** "Sat 12 Dec", or "Sat 12 Dec 2027" when withYear is true. */
export function formatCalendarDate(date: CalendarDate, { withYear = false } = {}): string {
  // Built by hand: the browser's own formatting adds a comma only when the year is included.
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][weekday(date)];
  const month = MONTH_NAMES[date.month - 1].slice(0, 3);
  const text = `${day} ${date.day} ${month}`;
  return withYear ? `${text} ${date.year}` : text;
}

/** 1 → "1st", 2 → "2nd", 11 → "11th", 23 → "23rd". */
export function ordinal(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  return `${n}${({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th"}`;
}

/** Extra detail for an occasion, e.g. "turns 31", "25th", or "expected date". */
export function upcomingDetail(item: Upcoming): string | undefined {
  if (item.turning !== undefined) return `turns ${item.turning}`;
  if (item.years !== undefined) return `${ordinal(item.years)} anniversary`;
  if (item.approximate) return "expected date, may move by a day";
  return undefined;
}
