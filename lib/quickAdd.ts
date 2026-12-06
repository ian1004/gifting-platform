/*
  Checks what the user typed into quick-add and turns it into a NewPerson.
  Kept separate from the screen so it's easy to test.
*/
import { daysInMonth, isLeapYear } from "./dates";
import type { NewPerson } from "./people";
import { RELATIONSHIPS, type Relationship } from "./types";

/** Exactly what the form fields contain. Everything is text, because that's what inputs give us. */
export type QuickAddValues = {
  name: string;
  day: string;
  month: string; // "1"–"12", or "" if not chosen
  year: string; // optional
  relationship: string; // "" if not chosen
};

export type QuickAddErrors = Partial<Record<keyof QuickAddValues, string>>;

export const MAX_NAME_LENGTH = 60;

export function validateQuickAdd(
  values: QuickAddValues,
  today: Date = new Date(),
): { ok: true; person: NewPerson } | { ok: false; errors: QuickAddErrors } {
  const errors: QuickAddErrors = {};

  const name = values.name.trim();
  if (!name) errors.name = "Enter a name.";
  else if (name.length > MAX_NAME_LENGTH) errors.name = `Keep the name under ${MAX_NAME_LENGTH} characters.`;

  const month = Number(values.month);
  const monthOk = Number.isInteger(month) && month >= 1 && month <= 12;
  if (!monthOk) errors.month = "Choose a month.";

  const yearText = values.year.trim();
  let year: number | undefined;
  if (yearText) {
    year = Number(yearText);
    if (!/^\d{4}$/.test(yearText) || year < 1900 || year > today.getFullYear()) {
      errors.year = `Enter a year between 1900 and ${today.getFullYear()}, or leave it blank.`;
      year = undefined;
    }
  }

  const dayText = values.day.trim();
  const day = Number(dayText);
  if (!/^\d{1,2}$/.test(dayText) || day < 1 || day > 31) {
    errors.day = "Enter a day from 1 to 31.";
  } else if (monthOk && day > daysInMonth(month)) {
    errors.day = `That month only has ${daysInMonth(month)} days.`;
  } else if (monthOk && year !== undefined && month === 2 && day === 29 && !isLeapYear(year)) {
    errors.day = `${year} wasn't a leap year, so it had no 29 February.`;
  } else if (monthOk && year !== undefined && new Date(year, month - 1, day) > today) {
    errors.year = "That date is in the future.";
  }

  const relationship = values.relationship as Relationship;
  if (!RELATIONSHIPS.includes(relationship)) errors.relationship = "Choose how you know them.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    person: {
      name,
      relationship,
      birthday: year === undefined ? { day, month } : { day, month, year },
    },
  };
}
