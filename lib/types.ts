/*
  The shapes of the app's data.

  A "type" describes what a piece of data must look like. It stores nothing itself,
  but TypeScript will warn us if any code creates or reads data that doesn't fit.

  Pattern used below: a list of allowed values written `as const`, followed by a type
  made from that list. The list can then fill dropdowns on screen, and the type checks
  the code. Both always stay in sync because one comes from the other.
*/

/** A unique random code that identifies a record, e.g. "3f2a9c1e-…". */
export type Id = string;

/**
 * A day of the year, with the year optional, e.g. { day: 12, month: 12 } for 12 December.
 * month is 1–12 (January = 1). We avoid full date-and-time values on purpose:
 * birthdays repeat every year, often have no known year, and time zones can shift
 * a full date-time by a day.
 */
export type DayMonth = {
  day: number;
  month: number;
  year?: number;
};

/** A specific calendar day in the past, written "YYYY-MM-DD", e.g. "2026-12-06". */
export type IsoDate = string;

/** A specific moment, written as an ISO timestamp, e.g. "2026-12-06T21:30:00.000Z". */
export type Timestamp = string;

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export const RELATIONSHIPS = [
  "partner",
  "parent",
  "sibling",
  "child",
  "grandparent",
  "friend",
  "colleague",
  "other",
] as const;
export type Relationship = (typeof RELATIONSHIPS)[number];

/** Only needed when the birth year is unknown. With a year, the app works out the age itself. */
export const AGE_RANGES = ["child", "teen", "20s", "30s", "40s", "50s", "60+"] as const;
export type AgeRange = (typeof AGE_RANGES)[number];

export type Person = {
  id: Id;
  name: string;
  relationship: Relationship;
  birthday: DayMonth;
  ageRange?: AgeRange;
  /** Short words or phrases, e.g. ["climbing", "coffee"]. */
  interests: string[];
  /** Free text, e.g. "wants to get into climbing". Empty string if none. */
  notes: string;
  /** Personal dates other than the birthday (anniversary, graduation…). */
  occasions: PersonalOccasion[];
};

// ---------------------------------------------------------------------------
// Occasions
// ---------------------------------------------------------------------------

/**
 * A date that belongs to one person (not the birthday, which lives on Person).
 * - "anniversary": repeats every year; year is the year it started, if known.
 * - "other": anything else, named by `label`, e.g. "Graduation".
 */
export type PersonalOccasion = {
  id: Id;
  type: "anniversary" | "other";
  /** Shown instead of the type name, e.g. "Graduation". Required for "other". */
  label?: string;
  date: DayMonth;
  /** true = happens every year; false = a one-off (then date.year should be set). */
  repeatsYearly: boolean;
};

/**
 * Occasions that fall on the same date for everyone. The app works out each year's date.
 * Who you buy for is set by putting people in a list tied to the occasion.
 * Add more here later (e.g. other countries' occasions) without changing anything else.
 */
export const CALENDAR_OCCASIONS = [
  "christmas",
  "valentines",
  "mothers-day",
  "fathers-day",
  "eid-al-fitr",
  "eid-al-adha",
  "diwali",
] as const;
export type CalendarOccasion = (typeof CALENDAR_OCCASIONS)[number];

/**
 * A pointer to "which occasion" something was for, e.g. which occasion a gift was bought for.
 * `kind` says which of the three sorts it is, and TypeScript then knows which other field exists.
 */
export type OccasionRef =
  | { kind: "birthday" }
  | { kind: "personal"; occasionId: Id }
  | { kind: "calendar"; occasion: CalendarOccasion };

// ---------------------------------------------------------------------------
// Lists
// ---------------------------------------------------------------------------

/** A user-made group such as "Family", "Work" or "Christmas". A person can be in many lists. */
export type PeopleList = {
  id: Id;
  name: string;
  personIds: Id[];
  /** If set, everyone in this list needs a gift for this occasion. */
  occasion?: CalendarOccasion;
};

// ---------------------------------------------------------------------------
// Gifts
// ---------------------------------------------------------------------------

/**
 * What a gift is: either a product from our catalogue (by its ID) or the user's own idea in words.
 * Only real catalogue IDs may appear in `productId`. The code checks them against the catalogue.
 */
export type GiftItem =
  | { kind: "product"; productId: Id }
  | { kind: "custom"; title: string };

/** "Save idea": a gift the user might buy for someone later. */
export type GiftIdea = {
  id: Id;
  personId: Id;
  item: GiftItem;
  note?: string;
  savedAt: Timestamp;
};

/** "I bought this": gift history. The gift finder won't suggest these again for this person. */
export type GiftRecord = {
  id: Id;
  personId: Id;
  item: GiftItem;
  occasion: OccasionRef;
  boughtOn: IsoDate;
};

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export const MESSAGE_TONES = ["funny", "heartfelt", "short"] as const;
export type MessageTone = (typeof MESSAGE_TONES)[number];

/**
 * A message the user sent (or copied to send) from the message writer. Used to show what was
 * sent before, and so the AI doesn't repeat itself next time.
 */
export type SentMessage = {
  id: Id;
  personId: Id;
  occasion: OccasionRef;
  tone: MessageTone;
  text: string;
  sentAt: Timestamp;
};
