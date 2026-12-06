import { describe, expect, it } from "vitest";
import { peopleForOccasion, upcomingAll } from "./home";
import { createPerson } from "./people";
import { emptyData, type AppData } from "./storage";

const today = { year: 2026, month: 12, day: 6 };
const priya = createPerson({ name: "Priya", relationship: "sibling", birthday: { day: 12, month: 12, year: 1996 } });
const tom = createPerson({ name: "Tom", relationship: "colleague", birthday: { day: 19, month: 12 } });
const mum = {
  ...createPerson({ name: "Mum", relationship: "parent", birthday: { day: 21, month: 6, year: 1965 } }),
  occasions: [{ id: "a", type: "anniversary" as const, label: "Mum & Dad", date: { day: 6, month: 12, year: 1990 }, repeatsYearly: true }],
};

function data(): AppData {
  return {
    ...emptyData(),
    people: [tom, priya, mum],
    lists: [
      { id: "l1", name: "Family Christmas", personIds: [priya.id, mum.id], occasion: "christmas" },
      { id: "l2", name: "Work Christmas", personIds: [tom.id, priya.id], occasion: "christmas" },
      { id: "l3", name: "Diwali", personIds: [], occasion: "diwali" },
      { id: "l4", name: "Family", personIds: [priya.id, mum.id] },
    ],
  };
}

describe("upcomingAll", () => {
  it("merges personal dates and shared occasions, soonest first", () => {
    const items = upcomingAll(data(), today);
    expect(items.slice(0, 4).map((i) => [i.title, i.daysUntil])).toEqual([
      ["Mum", 0], // anniversary today
      ["Priya", 6],
      ["Tom", 13],
      ["Christmas", 19],
    ]);
  });

  it("shows a shared occasion once, counting each person once across lists", () => {
    const christmas = upcomingAll(data(), today).filter((i) => i.kind === "group");
    expect(christmas).toHaveLength(1); // Diwali list is empty, so it's skipped
    expect(christmas[0].kind === "group" && christmas[0].personIds.length).toBe(3);
  });

  it("carries the details the screen needs", () => {
    const [mumItem, priyaItem] = upcomingAll(data(), today);
    expect(mumItem).toMatchObject({ kind: "person", occasionLabel: "Mum & Dad", years: 36 });
    expect(priyaItem).toMatchObject({ kind: "person", occasionLabel: "Birthday", turning: 30 });
  });

  it("is empty with no people", () => {
    expect(upcomingAll(emptyData(), today)).toEqual([]);
  });
});

describe("peopleForOccasion", () => {
  it("lists everyone in any list tied to the occasion, A–Z, once each", () => {
    expect(peopleForOccasion(data(), "christmas").map((p) => p.name)).toEqual(["Mum", "Priya", "Tom"]);
    expect(peopleForOccasion(data(), "diwali")).toEqual([]);
  });
});
