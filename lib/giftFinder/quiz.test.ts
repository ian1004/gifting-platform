import { describe, expect, it } from "vitest";
import { VIBES } from "../catalogue/types";
import type { Person } from "../types";
import { answerLines, NO_ANSWERS, optionsFor, otherInterests, QUESTIONS, rememberAnswers, startingAnswers } from "./quiz";

const person: Person = {
  id: "p1",
  name: "Priya",
  relationship: "friend",
  birthday: { day: 3, month: 4 },
  interests: ["Coffee", "crime novels"],
  notes: "Lives in Leeds",
  occasions: [],
};

const question = (key: string) => QUESTIONS.find((q) => q.key === key)!;

describe("questions", () => {
  it("asks five, with a vibe answer for every vibe products can have", () => {
    expect(QUESTIONS).toHaveLength(5);
    expect(question("vibe").options.map((o) => o.value)).toEqual([...VIBES]);
  });

  it("hides grown-up options for children and teenagers", () => {
    const labels = (age?: "child" | "30s") => optionsFor(question("avoid"), age).map((o) => o.label);
    expect(labels("child")).not.toContain("Alcohol");
    expect(labels("30s")).toContain("Alcohol");
    expect(labels(undefined)).toContain("Alcohol");
  });
});

describe("startingAnswers", () => {
  it("ticks interests the profile already has, up to the limit", () => {
    expect(startingAnswers(person)).toEqual({ ...NO_ANSWERS, interests: ["coffee"] });
    const keen = { ...person, interests: ["baking", "tea", "running", "travel", "pets"] };
    expect(startingAnswers(keen).interests).toEqual(["food", "coffee", "fitness"]);
  });
});

describe("answerLines", () => {
  it("puts answers into words and leaves out skipped questions", () => {
    expect(answerLines({ ...NO_ANSWERS, interests: ["food", "pets"], kind: ["experience"] })).toEqual([
      "- Most into: Food & cooking, Pets",
      "- They'd rather have: Something to do",
    ]);
    expect(answerLines(NO_ANSWERS)).toEqual([]);
  });
});

describe("otherInterests", () => {
  it("drops profile interests the latest answers leave out", () => {
    const busy = { ...person, interests: ["crime novels", "running", "Coffee & tea", "Pets"] };
    expect(otherInterests(busy, { ...NO_ANSWERS, interests: ["fitness"] })).toEqual(["crime novels", "running"]);
    expect(otherInterests(busy, NO_ANSWERS)).toEqual(busy.interests); // skipped, so use everything we know
  });
});

describe("rememberAnswers", () => {
  it("adds only new interests, and marks the extra details in the notes", () => {
    const result = rememberAnswers(person, { ...NO_ANSWERS, interests: ["coffee", "pets"], extra: " Loves dogs " });
    expect(result).toEqual({
      changes: { interests: ["Coffee", "crime novels", "Pets"], notes: "Lives in Leeds\nGift quiz: Loves dogs" },
      notesFull: false,
    });
  });

  it("replaces the last run's answers, keeps what the user typed, and fills in the next quiz", () => {
    const run = (p: Person, interests: string[], extra: string) => ({
      ...p,
      ...rememberAnswers(p, { ...NO_ANSWERS, interests, extra }).changes,
    });
    const third = run(run(run(person, ["pets"], "Loves dogs"), ["gaming"], "Has a PS5"), ["fashion"], "Likes hats");
    expect(third.interests).toEqual(["Coffee", "crime novels", "Fashion"]);
    expect(third.notes).toBe("Lives in Leeds\nGift quiz: Likes hats");
    expect(startingAnswers(third).extra).toBe("Likes hats");
    expect(run(third, [], "").notes).toBe("Lives in Leeds");
  });

  it("leaves the details out when they don't fit", () => {
    const full = { ...person, notes: "x".repeat(995) };
    const result = rememberAnswers(full, { ...NO_ANSWERS, extra: "Loves dogs" });
    expect(result.notesFull).toBe(true);
    expect(result.changes.notes).toBe(full.notes);
  });
});
