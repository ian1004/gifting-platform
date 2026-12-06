import { describe, expect, it } from "vitest";
import { createPerson } from "./people";
import {
  MAX_INTERESTS,
  addInterest,
  sortByName,
  toProfileValues,
  validateProfile,
  type ProfileValues,
} from "./profile";

const today = new Date(2026, 11, 6);
const sam = createPerson({
  name: "Sam",
  relationship: "friend",
  birthday: { day: 3, month: 3 },
  ageRange: "30s",
  interests: ["coffee"],
  notes: "Wants to get into climbing.",
});

describe("toProfileValues", () => {
  it("turns a person into form text", () => {
    expect(toProfileValues(sam)).toEqual({
      name: "Sam",
      day: "3",
      month: "3",
      year: "",
      relationship: "friend",
      ageRange: "30s",
      interests: ["coffee"],
      notes: "Wants to get into climbing.",
    });
  });
});

describe("validateProfile", () => {
  const edit = (changes: Partial<ProfileValues>) => validateProfile({ ...toProfileValues(sam), ...changes }, today);

  it("returns tidy changes ready to save", () => {
    expect(edit({ notes: "  Loves oat lattes  ", interests: ["coffee", "climbing"] })).toEqual({
      ok: true,
      changes: {
        name: "Sam",
        relationship: "friend",
        birthday: { day: 3, month: 3 },
        ageRange: "30s",
        interests: ["coffee", "climbing"],
        notes: "Loves oat lattes",
      },
    });
  });

  it("drops the age range once a birth year is known", () => {
    const result = edit({ year: "1994" });
    expect(result.ok && result.changes.ageRange).toBeUndefined();
  });

  it("allows clearing the age range", () => {
    const result = edit({ ageRange: "" });
    expect(result.ok && result.changes.ageRange).toBeUndefined();
  });

  it("reports quick-add errors and its own errors together", () => {
    const result = edit({ name: "", ageRange: "toddler", notes: "x".repeat(1001) });
    expect(result.ok ? [] : Object.keys(result.errors).sort()).toEqual(["ageRange", "name", "notes"]);
  });
});

describe("addInterest", () => {
  it("tidies spaces and adds to the end", () => {
    expect(addInterest(["coffee"], "  rock   climbing ")).toEqual(["coffee", "rock climbing"]);
  });

  it("ignores blanks and duplicates in any capitalisation", () => {
    const list = ["Coffee"];
    expect(addInterest(list, "   ")).toBe(list);
    expect(addInterest(list, "coffee")).toBe(list);
  });

  it("stops at the maximum number of interests", () => {
    const full = Array.from({ length: MAX_INTERESTS }, (_, i) => `interest ${i}`);
    expect(addInterest(full, "one more")).toBe(full);
  });
});

describe("sortByName", () => {
  it("sorts A–Z ignoring capitals, without changing the original list", () => {
    const people = ["tom", "Ánna", "Ben"].map((name) =>
      createPerson({ name, relationship: "friend", birthday: { day: 1, month: 1 } }),
    );
    expect(sortByName(people).map((p) => p.name)).toEqual(["Ánna", "Ben", "tom"]);
    expect(people.map((p) => p.name)).toEqual(["tom", "Ánna", "Ben"]);
  });
});
