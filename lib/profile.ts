/*
  The profile form: turning a Person into form values, checking edits, and turning
  the edits back into changes to save. Kept separate from the screen so it's easy to test.
*/
import type { Person } from "./types";
import { AGE_RANGES, type AgeRange } from "./types";
import { validateQuickAdd, type QuickAddErrors, type QuickAddValues } from "./quickAdd";

export type ProfileValues = QuickAddValues & {
  ageRange: string; // "" if not chosen
  interests: string[];
  notes: string;
};

export type ProfileErrors = QuickAddErrors & { ageRange?: string; notes?: string };

export const MAX_NOTES_LENGTH = 1000;
export const MAX_INTEREST_LENGTH = 40;
export const MAX_INTERESTS = 20;

/** Fills the form with a person's current details. */
export function toProfileValues(person: Person): ProfileValues {
  return {
    name: person.name,
    day: String(person.birthday.day),
    month: String(person.birthday.month),
    year: person.birthday.year === undefined ? "" : String(person.birthday.year),
    relationship: person.relationship,
    ageRange: person.ageRange ?? "",
    interests: person.interests,
    notes: person.notes,
  };
}

export type PersonChanges = Pick<Person, "name" | "relationship" | "birthday" | "interests" | "notes" | "ageRange">;

export function validateProfile(
  values: ProfileValues,
  today: Date = new Date(),
): { ok: true; changes: PersonChanges } | { ok: false; errors: ProfileErrors } {
  // Name, birthday and relationship follow exactly the same rules as quick-add.
  const basics = validateQuickAdd(values, today);
  const errors: ProfileErrors = basics.ok ? {} : { ...basics.errors };

  const ageRange = values.ageRange as AgeRange;
  if (values.ageRange !== "" && !AGE_RANGES.includes(ageRange)) errors.ageRange = "Choose an age range.";

  const notes = values.notes.trim();
  if (notes.length > MAX_NOTES_LENGTH) errors.notes = `Keep notes under ${MAX_NOTES_LENGTH} characters.`;

  if (!basics.ok || Object.keys(errors).length > 0) return { ok: false, errors };

  const { birthday } = basics.person;
  return {
    ok: true,
    changes: {
      ...basics.person,
      // With a birth year, the app knows their age, so a separate age range isn't needed.
      ageRange: birthday.year === undefined && values.ageRange !== "" ? ageRange : undefined,
      interests: values.interests,
      notes,
    },
  };
}

/**
 * Adds an interest to the list, tidied up. Ignores blanks and duplicates (any capitalisation),
 * and stops at MAX_INTERESTS. Returns the same list if nothing was added.
 */
export function addInterest(interests: string[], text: string): string[] {
  const interest = text.trim().replace(/\s+/g, " ").slice(0, MAX_INTEREST_LENGTH);
  if (!interest || interests.length >= MAX_INTERESTS) return interests;
  if (interests.some((i) => i.toLowerCase() === interest.toLowerCase())) return interests;
  return [...interests, interest];
}

/** Sorts people A–Z by name, the British way (ignores capitalisation and accents). */
export function sortByName(people: Person[]): Person[] {
  return [...people].sort((a, b) => a.name.localeCompare(b.name, "en-GB", { sensitivity: "base" }));
}
