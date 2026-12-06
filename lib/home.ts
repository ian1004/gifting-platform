/*
  What the home screen shows: every upcoming occasion across everyone, soonest first.
  Personal dates (birthdays, anniversaries) are one entry per person. Shared occasions
  (Christmas, Eid…) are ONE entry for everyone in lists tied to them, e.g. "Christmas · 8 people".
*/
import {
  APPROXIMATE_OCCASIONS,
  CALENDAR_OCCASION_LABELS,
  daysBetween,
  nextCalendarOccasion,
  upcomingForPerson,
  type CalendarDate,
} from "./occasions";
import type { AppData } from "./storage";
import type { CalendarOccasion, Id, OccasionRef } from "./types";

export type HomeItem =
  | {
      kind: "person";
      key: string;
      personId: Id;
      /** The person's name, e.g. "Priya". */
      title: string;
      /** e.g. "Birthday" or "Mum & Dad". */
      occasionLabel: string;
      occasion: OccasionRef;
      date: CalendarDate;
      daysUntil: number;
      turning?: number;
      years?: number;
    }
  | {
      kind: "group";
      key: string;
      occasion: CalendarOccasion;
      /** e.g. "Christmas". */
      title: string;
      personIds: Id[];
      date: CalendarDate;
      daysUntil: number;
      approximate: boolean;
    };

export function upcomingAll(data: AppData, today: CalendarDate): HomeItem[] {
  const items: HomeItem[] = [];

  // Personal dates: pass no lists, so shared occasions aren't repeated for every person.
  for (const person of data.people) {
    for (const u of upcomingForPerson(person, [], today)) {
      items.push({
        kind: "person",
        key: `${person.id}-${u.key}`,
        personId: person.id,
        title: person.name,
        occasionLabel: u.label,
        occasion: u.occasion,
        date: u.date,
        daysUntil: u.daysUntil,
        turning: u.turning,
        years: u.years,
      });
    }
  }

  // Shared occasions: everyone in any list tied to the occasion, counted once.
  const peopleIds = new Set(data.people.map((p) => p.id));
  const byOccasion = new Map<CalendarOccasion, Set<Id>>();
  for (const list of data.lists) {
    if (!list.occasion) continue;
    const members = byOccasion.get(list.occasion) ?? new Set<Id>();
    list.personIds.filter((id) => peopleIds.has(id)).forEach((id) => members.add(id));
    byOccasion.set(list.occasion, members);
  }
  for (const [occasion, members] of byOccasion) {
    if (members.size === 0) continue; // an empty Christmas list isn't something to buy for
    const date = nextCalendarOccasion(occasion, today);
    if (!date) continue;
    items.push({
      kind: "group",
      key: `group-${occasion}`,
      occasion,
      title: CALENDAR_OCCASION_LABELS[occasion],
      personIds: [...members],
      date,
      daysUntil: daysBetween(today, date),
      approximate: APPROXIMATE_OCCASIONS.includes(occasion),
    });
  }

  // Soonest first; on the same day, people before groups, then A–Z.
  return items.sort(
    (a, b) =>
      a.daysUntil - b.daysUntil ||
      (a.kind === b.kind ? 0 : a.kind === "person" ? -1 : 1) ||
      a.title.localeCompare(b.title, "en-GB", { sensitivity: "base" }),
  );
}

/** Everyone who needs a gift for a shared occasion (in any list tied to it), A–Z. */
export function peopleForOccasion(data: AppData, occasion: CalendarOccasion) {
  const ids = new Set(data.lists.filter((l) => l.occasion === occasion).flatMap((l) => l.personIds));
  return data.people
    .filter((p) => ids.has(p.id))
    .sort((a, b) => a.name.localeCompare(b.name, "en-GB", { sensitivity: "base" }));
}

/** Gift deliveries need time: within this many days, the home screen nudges you to order. */
export const ORDER_SOON_DAYS = 10;
