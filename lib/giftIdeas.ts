/*
  Saved gift ideas ("Save idea" in the gift finder; listed on the person's profile).

  Like the other actions, each returns NEW data rather than changing the old data in place.
  Use them through the store, e.g. `updateAppData(d => saveProductIdea(d, personId, productId))`.
*/
import { newId } from "./ids";
import type { AppData } from "./storage";
import type { GiftIdea, Id } from "./types";

/** The saved idea for this catalogue product and person, if there is one. */
export function findProductIdea(data: AppData, personId: Id, productId: string): GiftIdea | undefined {
  return data.giftIdeas.find(
    (idea) => idea.personId === personId && idea.item.kind === "product" && idea.item.productId === productId,
  );
}

/** Saves a catalogue product as an idea for this person. Does nothing if it's already saved. */
export function saveProductIdea(data: AppData, personId: Id, productId: string, now = new Date()): AppData {
  if (findProductIdea(data, personId, productId)) return data;
  const idea: GiftIdea = {
    id: newId(),
    personId,
    item: { kind: "product", productId },
    savedAt: now.toISOString(),
  };
  return { ...data, giftIdeas: [...data.giftIdeas, idea] };
}

export function removeIdea(data: AppData, ideaId: Id): AppData {
  if (!data.giftIdeas.some((idea) => idea.id === ideaId)) return data;
  return { ...data, giftIdeas: data.giftIdeas.filter((idea) => idea.id !== ideaId) };
}

/** This person's saved ideas, newest first. */
export function ideasForPerson(data: AppData, personId: Id): GiftIdea[] {
  return data.giftIdeas
    .filter((idea) => idea.personId === personId)
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
