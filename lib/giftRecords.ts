/*
  Gift history ("I bought this" in the gift finder; listed on the person's profile).
  Products bought for someone are never suggested to them again.

  Like the other actions, each returns NEW data rather than changing the old data in place.
*/
import { removeIdea, findProductIdea } from "./giftIdeas";
import { newId } from "./ids";
import { CALENDAR_OCCASION_LABELS, personalOccasionLabel, type CalendarDate } from "./occasions";
import type { AppData } from "./storage";
import type { GiftRecord, Id, IsoDate, OccasionRef, Person } from "./types";

/** "2026-12-11" for 11 December 2026. */
export function toIsoDate(date: CalendarDate): IsoDate {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

/** The reverse of toIsoDate. */
export function fromIsoDate(text: IsoDate): CalendarDate {
  const [year, month, day] = text.split("-").map(Number);
  return { year, month, day };
}

/** The record of buying this catalogue product for this person, if there is one. */
export function findProductRecord(data: AppData, personId: Id, productId: string): GiftRecord | undefined {
  return data.giftRecords.find(
    (r) => r.personId === personId && r.item.kind === "product" && r.item.productId === productId,
  );
}

/**
 * Records that a catalogue product was bought for a person, for an occasion, on a date.
 * Does nothing if it's already recorded. If it was a saved idea, the idea is removed:
 * it's been bought, so it's no longer just an idea.
 */
export function recordProductPurchase(
  data: AppData,
  personId: Id,
  productId: string,
  occasion: OccasionRef,
  boughtOn: CalendarDate,
): AppData {
  if (findProductRecord(data, personId, productId)) return data;
  const record: GiftRecord = {
    id: newId(),
    personId,
    item: { kind: "product", productId },
    occasion,
    boughtOn: toIsoDate(boughtOn),
  };
  const idea = findProductIdea(data, personId, productId);
  const withRecord = { ...data, giftRecords: [...data.giftRecords, record] };
  return idea ? removeIdea(withRecord, idea.id) : withRecord;
}

export function removeRecord(data: AppData, recordId: Id): AppData {
  if (!data.giftRecords.some((r) => r.id === recordId)) return data;
  return { ...data, giftRecords: data.giftRecords.filter((r) => r.id !== recordId) };
}

/** This person's gift history, most recent first. */
export function recordsForPerson(data: AppData, personId: Id): GiftRecord[] {
  return data.giftRecords
    .filter((r) => r.personId === personId)
    .sort((a, b) => b.boughtOn.localeCompare(a.boughtOn));
}

/** IDs of catalogue products already bought for this person: the gift finder leaves these out. */
export function boughtProductIds(data: AppData, personId: Id): string[] {
  return data.giftRecords.flatMap((r) =>
    r.personId === personId && r.item.kind === "product" ? [r.item.productId] : [],
  );
}

/** What a gift was for, in words: "Birthday", "Christmas", "Graduation"… */
export function occasionRefLabel(occasion: OccasionRef, person: Person): string {
  switch (occasion.kind) {
    case "birthday":
      return "Birthday";
    case "calendar":
      return CALENDAR_OCCASION_LABELS[occasion.occasion];
    case "personal": {
      // The personal date may have been deleted since the gift was bought.
      const found = person.occasions.find((o) => o.id === occasion.occasionId);
      return found ? personalOccasionLabel(found) : "Another occasion";
    }
  }
}
