/*
  Actions for people: add, update and delete.

  Each action takes the current data and returns NEW data, and never edits the old data
  in place. This is how React notices that something changed: it compares the old and new
  objects, and if they're different objects, it redraws the screen.

  Use them through the store, e.g. `updateAppData(data => addPerson(data, person))`.
*/
import { newId } from "./ids";
import type { AppData } from "./storage";
import type { Id, Person } from "./types";

/** What quick-add needs. Everything else gets a sensible empty default. */
export type NewPerson = Pick<Person, "name" | "relationship" | "birthday"> &
  Partial<Pick<Person, "ageRange" | "interests" | "notes" | "occasions">>;

/** Builds a complete Person (with a new ID) from the quick-add details. Doesn't save anything. */
export function createPerson(input: NewPerson): Person {
  return {
    interests: [],
    notes: "",
    occasions: [],
    ...input,
    name: input.name.trim(),
    id: newId(),
  };
}

export function addPerson(data: AppData, person: Person): AppData {
  return { ...data, people: [...data.people, person] };
}

/** Changes some fields of one person. The ID can't be changed. */
export function updatePerson(data: AppData, id: Id, changes: Partial<Omit<Person, "id">>): AppData {
  if (!data.people.some((p) => p.id === id)) return data;
  return {
    ...data,
    people: data.people.map((p) => (p.id === id ? { ...p, ...changes } : p)),
  };
}

/**
 * Deletes a person and everything that belongs to them: removes them from every list,
 * and deletes their saved gift ideas, gift history and sent messages.
 */
export function deletePerson(data: AppData, id: Id): AppData {
  if (!data.people.some((p) => p.id === id)) return data;
  return {
    ...data,
    people: data.people.filter((p) => p.id !== id),
    lists: data.lists.map((list) =>
      list.personIds.includes(id)
        ? { ...list, personIds: list.personIds.filter((pid) => pid !== id) }
        : list,
    ),
    giftIdeas: data.giftIdeas.filter((idea) => idea.personId !== id),
    giftRecords: data.giftRecords.filter((record) => record.personId !== id),
    sentMessages: data.sentMessages.filter((message) => message.personId !== id),
  };
}
