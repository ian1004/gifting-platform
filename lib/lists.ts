/*
  Actions for lists ("Family", "Work", "Christmas"…). Like the people actions, each takes the
  current data and returns new data. A person can be in many lists; a list can be tied to a
  calendar occasion, meaning everyone in it needs a gift for that occasion.
*/
import { newId } from "./ids";
import type { AppData } from "./storage";
import type { CalendarOccasion, Id, PeopleList } from "./types";

export const MAX_LIST_NAME_LENGTH = 30;

/** Checks a list name: required, not too long, and not the same as another list (any capitalisation). */
export function validateListName(name: string, lists: PeopleList[], ignoreId?: Id): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return "Give the list a name.";
  if (trimmed.length > MAX_LIST_NAME_LENGTH) return `Keep the name under ${MAX_LIST_NAME_LENGTH} characters.`;
  const clash = lists.some((l) => l.id !== ignoreId && l.name.toLowerCase() === trimmed.toLowerCase());
  if (clash) return "You already have a list with that name.";
  return undefined;
}

export function createList(name: string, occasion?: CalendarOccasion): PeopleList {
  return { id: newId(), name: name.trim(), personIds: [], ...(occasion ? { occasion } : {}) };
}

export function addList(data: AppData, list: PeopleList): AppData {
  return { ...data, lists: [...data.lists, list] };
}

/** Renames a list and/or changes its occasion. Pass `occasion: undefined` to untie it. */
export function updateList(data: AppData, id: Id, changes: { name?: string; occasion?: CalendarOccasion }): AppData {
  if (!data.lists.some((l) => l.id === id)) return data;
  return {
    ...data,
    lists: data.lists.map((l) => {
      if (l.id !== id) return l;
      const next: PeopleList = { ...l, ...(changes.name !== undefined ? { name: changes.name.trim() } : {}) };
      if ("occasion" in changes) {
        if (changes.occasion) next.occasion = changes.occasion;
        else delete next.occasion;
      }
      return next;
    }),
  };
}

/** Deletes a list. The people in it are not deleted. */
export function deleteList(data: AppData, id: Id): AppData {
  if (!data.lists.some((l) => l.id === id)) return data;
  return { ...data, lists: data.lists.filter((l) => l.id !== id) };
}

/** Adds a person to a list, or removes them, depending on `inList`. */
export function setMembership(data: AppData, listId: Id, personId: Id, inList: boolean): AppData {
  const list = data.lists.find((l) => l.id === listId);
  if (!list || list.personIds.includes(personId) === inList) return data;
  const personIds = inList ? [...list.personIds, personId] : list.personIds.filter((id) => id !== personId);
  return { ...data, lists: data.lists.map((l) => (l.id === listId ? { ...l, personIds } : l)) };
}

/** The lists a person is in. */
export function listsForPerson(lists: PeopleList[], personId: Id): PeopleList[] {
  return lists.filter((l) => l.personIds.includes(personId));
}

/** Sorts lists A–Z by name. */
export function sortLists(lists: PeopleList[]): PeopleList[] {
  return [...lists].sort((a, b) => a.name.localeCompare(b.name, "en-GB", { sensitivity: "base" }));
}

/** Common lists offered as one-tap shortcuts. */
export const SUGGESTED_LISTS: readonly { name: string; occasion?: CalendarOccasion }[] = [
  { name: "Family" },
  { name: "Friends" },
  { name: "Work" },
  { name: "Christmas", occasion: "christmas" },
  { name: "Mother's Day", occasion: "mothers-day" },
  { name: "Father's Day", occasion: "fathers-day" },
  { name: "Valentine's Day", occasion: "valentines" },
  { name: "Eid al-Fitr", occasion: "eid-al-fitr" },
  { name: "Eid al-Adha", occasion: "eid-al-adha" },
  { name: "Diwali", occasion: "diwali" },
];

/** Suggestions the user doesn't already have (by name). */
export function remainingSuggestions(lists: PeopleList[]) {
  const taken = new Set(lists.map((l) => l.name.toLowerCase()));
  return SUGGESTED_LISTS.filter((s) => !taken.has(s.name.toLowerCase()));
}
