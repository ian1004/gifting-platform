import { describe, expect, it } from "vitest";
import { getCatalogue } from "../catalogue/catalogue";
import { PRICE_BANDS } from "../catalogue/types";
import { matchProducts } from "../giftFinder/match";
import { buildPrompt, offeredProducts, shortlist, type FinderChoices } from "../giftFinder/prompt";
import { MAX_EXTRA_LENGTH } from "../giftFinder/quiz";
import type { Person } from "../types";
import { claudeLink } from "./claudeLink";

describe("claudeLink", () => {
  it("carries the prompt exactly, including line breaks and symbols", () => {
    const prompt = 'Budget: £15–£30\nAge: 60+ & "fun" 🎁 100%?';
    const { href, filled } = claudeLink(prompt);
    expect(filled).toBe(true);
    expect(href.startsWith("https://claude.ai/new?q=")).toBe(true);
    expect(href).not.toContain("+");
    expect(new URL(href).searchParams.get("q")).toBe(prompt);
  });

  it("opens an empty chat when the prompt is too long for a link", () => {
    expect(claudeLink("x".repeat(10_000))).toEqual({ href: "https://claude.ai/new", filled: false });
  });

  it("fits a typical gift prompt in every budget", () => {
    const person: Person = {
      id: "p1",
      name: "Priya",
      relationship: "friend",
      birthday: { day: 3, month: 4 },
      interests: ["climbing", "coffee", "crime novels"],
      notes: "Wants to get into climbing. Just moved into a new flat and has a new puppy.",
      occasions: [],
    };
    for (const budget of PRICE_BANDS) {
      const choices: FinderChoices = {
        budget,
        answers: {
          interests: ["food", "fitness", "outdoors"],
          vibe: ["treat"],
          kind: ["consumable"],
          life: ["home", "pet"],
          avoid: ["food", "scented", "bulky", "hobby-kit"],
          extra: "x".repeat(MAX_EXTRA_LENGTH),
        },
        occasion: { kind: "calendar", occasion: "eid-al-fitr" },
        occasionLabel: "Eid al-Fitr",
      };
      const matches = matchProducts(shortlist(getCatalogue(), person, undefined, choices), choices.answers);
      const prompt = buildPrompt(person, undefined, choices, offeredProducts(person, choices.answers, matches));
      expect(claudeLink(prompt).filled).toBe(true);
    }
  });
});
