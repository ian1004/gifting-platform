/*
  Checks the "add an occasion" form and turns it into a PersonalOccasion.
*/
import { daysInMonth, isLeapYear } from "./dates";
import { newId } from "./ids";
import type { PersonalOccasion } from "./types";

export type OccasionValues = {
  type: "anniversary" | "other";
  label: string;
  day: string;
  month: string;
  year: string;
  repeatsYearly: boolean;
};

export type OccasionErrors = Partial<Record<"label" | "day" | "month" | "year", string>>;

export const MAX_LABEL_LENGTH = 40;
/** One-off occasions can be planned this many years ahead. */
const YEARS_AHEAD = 5;

export function validateOccasion(
  values: OccasionValues,
  today: Date = new Date(),
): { ok: true; occasion: PersonalOccasion } | { ok: false; errors: OccasionErrors } {
  const errors: OccasionErrors = {};
  const thisYear = today.getFullYear();
  // Anniversaries always repeat; "other" occasions repeat only if the box is ticked.
  const repeatsYearly = values.type === "anniversary" ? true : values.repeatsYearly;

  const label = values.label.trim();
  if (values.type === "other" && !label) errors.label = "Give it a name, e.g. Graduation.";
  else if (label.length > MAX_LABEL_LENGTH) errors.label = `Keep the name under ${MAX_LABEL_LENGTH} characters.`;

  const month = Number(values.month);
  const monthOk = Number.isInteger(month) && month >= 1 && month <= 12;
  if (!monthOk) errors.month = "Choose a month.";

  const yearText = values.year.trim();
  let year: number | undefined;
  if (yearText) {
    year = Number(yearText);
    // Repeating dates look back (the year it started); one-offs can be in the next few years.
    const maxYear = repeatsYearly ? thisYear : thisYear + YEARS_AHEAD;
    if (!/^\d{4}$/.test(yearText) || year < 1900 || year > maxYear) {
      errors.year = `Enter a year between 1900 and ${maxYear}.`;
      year = undefined;
    }
  } else if (!repeatsYearly) {
    errors.year = "A one-off occasion needs a year.";
  }

  const dayText = values.day.trim();
  const day = Number(dayText);
  if (!/^\d{1,2}$/.test(dayText) || day < 1 || day > 31) {
    errors.day = "Enter a day from 1 to 31.";
  } else if (monthOk && day > daysInMonth(month)) {
    errors.day = `That month only has ${daysInMonth(month)} days.`;
  } else if (monthOk && year !== undefined && month === 2 && day === 29 && !isLeapYear(year)) {
    errors.day = `${year} isn't a leap year, so it has no 29 February.`;
  } else if (monthOk && year !== undefined && !repeatsYearly) {
    const date = new Date(year, month - 1, day);
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (date < startOfToday) errors.year = "That date has already passed.";
  } else if (monthOk && year !== undefined && repeatsYearly && new Date(year, month - 1, day) > today) {
    errors.year = "For a yearly date, use the year it started (not in the future).";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    occasion: {
      id: newId(),
      type: values.type,
      ...(label ? { label } : {}),
      date: year === undefined ? { day, month } : { day, month, year },
      repeatsYearly,
    },
  };
}
