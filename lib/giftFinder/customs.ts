/*
  What the gift finder knows about festivals: a short note for the AI, and products we never offer.
  The notes are general customs, not facts about the person, and the AI is told so.
  Adding a festival? Check the wording with someone who celebrates it.
*/
import type { InterestTag } from "../catalogue/types";
import type { CalendarOccasion, OccasionRef } from "../types";

type Customs = { note: string; avoid?: readonly InterestTag[] };

const EID: Customs = {
  note: "Families exchange gifts, and children are traditionally given money (Eidi). Never suggest anything to do with alcohol.",
  avoid: ["drinks"], // "drinks" is the catalogue's tag for alcohol
};

const CUSTOMS: Partial<Record<CalendarOccasion, Customs>> = {
  "eid-al-fitr": EID,
  "eid-al-adha": EID,
  diwali: { note: "Sweets, gift boxes and decorations for the home are traditional gifts." },
};

/** The customs for an occasion, or undefined if there's nothing special to know (e.g. birthdays). */
export function customsFor(occasion: OccasionRef): Customs | undefined {
  return occasion.kind === "calendar" ? CUSTOMS[occasion.occasion] : undefined;
}
