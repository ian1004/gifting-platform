import { describe, expect, it } from "vitest";
import {
  addList,
  createList,
  deleteList,
  listsForPerson,
  remainingSuggestions,
  setMembership,
  sortLists,
  updateList,
  validateListName,
} from "./lists";
import { emptyData, type AppData } from "./storage";

const family = { ...createList("Family"), personIds: ["p1", "p2"] };
const xmas = createList("Christmas", "christmas");
const data = (): AppData => ({ ...emptyData(), lists: [family, xmas] });

describe("validateListName", () => {
  it("needs a name that isn't too long", () => {
    expect(validateListName("  ", [])).toBe("Give the list a name.");
    expect(validateListName("x".repeat(31), [])).toMatch(/under 30/);
    expect(validateListName("Work", [])).toBeUndefined();
  });

  it("rejects duplicates in any capitalisation, except the list's own name", () => {
    expect(validateListName(" family ", [family])).toBe("You already have a list with that name.");
    expect(validateListName("FAMILY", [family], family.id)).toBeUndefined();
  });
});

describe("list actions", () => {
  it("creates and adds a tidy list", () => {
    const work = createList("  Work ");
    expect(work).toMatchObject({ name: "Work", personIds: [] });
    expect("occasion" in work).toBe(false);
    expect(addList(emptyData(), work).lists).toEqual([work]);
  });

  it("renames, ties and unties an occasion", () => {
    let d = updateList(data(), family.id, { name: " Close family ", occasion: "christmas" });
    expect(d.lists[0]).toMatchObject({ name: "Close family", occasion: "christmas" });
    d = updateList(d, family.id, { occasion: undefined });
    expect("occasion" in d.lists[0]).toBe(false);
    expect(d.lists[0].name).toBe("Close family"); // name untouched when not given
  });

  it("deletes a list but not its people", () => {
    const d = { ...data(), people: [] };
    expect(deleteList(d, family.id).lists).toEqual([xmas]);
  });

  it("adds and removes members, and ignores changes that change nothing", () => {
    const d = data();
    expect(setMembership(d, xmas.id, "p1", true).lists[1].personIds).toEqual(["p1"]);
    expect(setMembership(d, family.id, "p1", false).lists[0].personIds).toEqual(["p2"]);
    expect(setMembership(d, family.id, "p1", true)).toBe(d); // already in it
    expect(setMembership(d, "no-such-list", "p1", true)).toBe(d);
  });

  it("finds a person's lists and sorts lists A–Z", () => {
    expect(listsForPerson(data().lists, "p2")).toEqual([family]);
    expect(sortLists(data().lists).map((l) => l.name)).toEqual(["Christmas", "Family"]);
  });

  it("only suggests lists the user doesn't have yet", () => {
    const names = remainingSuggestions(data().lists).map((s) => s.name);
    expect(names).not.toContain("Family");
    expect(names).not.toContain("Christmas");
    expect(names).toContain("Work");
  });
});
