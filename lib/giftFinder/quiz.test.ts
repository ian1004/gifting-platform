import { describe, expect, it } from "vitest";
import { VIBES } from "../catalogue/types";
import type { Person } from "../types";
import { answerLines, NO_ANSWERS, optionsFor, QUESTIONS, rememberAnswers, startingAnswers } from "./quiz";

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

describe("rememberAnswers", () => {
  it("adds only new interests, and puts the extra details on their own line in the notes", () => {
    const result = rememberAnswers(person, { ...NO_ANSWERS, interests: ["coffee", "pets"], extra: " Loves dogs " });
    expect(result).toEqual({
      changes: { interests: ["Coffee", "crime novels", "Pets"], notes: "Lives in Leeds\nLoves dogs" },
      notesFull: false,
    });
  });

  it("replaces what the quiz saved last time instead of repeating it", () => {
    const saved = { ...person, notes: "Lives in Leeds\nLoves dogs" };
    const notes = (extra: string) => rememberAnswers(saved, { ...NO_ANSWERS, extra }, "Loves dogs").changes.notes;
    expect(notes("Loves dogs")).toBe("Lives in Leeds\nLoves dogs");
    expect(notes("Loves cats")).toBe("Lives in Leeds\nLoves cats");
  });

  it("leaves the notes alone when the details don't fit", () => {
    const full = { ...person, notes: "x".repeat(995) };
    const result = rememberAnswers(full, { ...NO_ANSWERS, extra: "Loves dogs" });
    expect(result.notesFull).toBe(true);
    expect(result.changes.notes).toBe(full.notes);
  });
});
