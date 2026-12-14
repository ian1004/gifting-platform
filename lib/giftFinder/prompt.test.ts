import { describe, expect, it } from "vitest";
import { getCatalogue } from "../catalogue/catalogue";
import type { Product } from "../catalogue/types";
import type { Person } from "../types";
import { ageRangeFor, buildPrompt, offeredProducts, shortlist, type FinderChoices } from "./prompt";
import { NO_ANSWERS } from "./quiz";

const today = { year: 2026, month: 12, day: 11 };

function person(changes: Partial<Person> = {}): Person {
  return {
    id: "p1",
    name: "Priya Sharma",
    relationship: "friend",
    birthday: { day: 3, month: 4 },
    interests: ["climbing", "coffee"],
    notes: "Wants to get into climbing",
    occasions: [],
    ...changes,
  };
}

function product(changes: Partial<Product>): Product {
  return {
    id: "x",
    name: "X",
    image: "/catalogue/placeholder.svg",
    url: "https://example.com/x",
    priceBand: "15-30",
    interests: ["coffee"],
    ageRange: ["20s", "30s"],
    vibe: ["fun"],
    suitableFor: ["friend"],
    placeholder: true,
    ...changes,
  };
}

const choices: FinderChoices = { budget: "15-30", answers: { ...NO_ANSWERS, vibe: ["fun"] }, occasion: { kind: "birthday" }, occasionLabel: "Birthday" };
const eid: FinderChoices = {
  ...choices,
  occasion: { kind: "calendar", occasion: "eid-al-adha" },
  occasionLabel: "Eid al-Adha",
};

const none = { best: [], others: [] };

describe("ageRangeFor", () => {
  it("works out the range from the birth year, counting whether the birthday has passed", () => {
    expect(ageRangeFor(person({ birthday: { day: 11, month: 12, year: 1996 } }), today)).toBe("30s"); // 30 today
    expect(ageRangeFor(person({ birthday: { day: 12, month: 12, year: 1996 } }), today)).toBe("20s"); // 30 tomorrow
    expect(ageRangeFor(person({ birthday: { day: 1, month: 1, year: 2014 } }), today)).toBe("child"); // 12
    expect(ageRangeFor(person({ birthday: { day: 1, month: 1, year: 1950 } }), today)).toBe("60+");
  });

  it("uses the chosen range when there's no year, or undefined", () => {
    expect(ageRangeFor(person({ ageRange: "40s" }), today)).toBe("40s");
    expect(ageRangeFor(person(), today)).toBeUndefined();
  });
});

describe("shortlist", () => {
  const products = [
    product({ id: "ok" }),
    product({ id: "wrong-budget", priceBand: "60+" }),
    product({ id: "wrong-relationship", suitableFor: ["partner"] }),
    product({ id: "wrong-age", ageRange: ["60+"] }),
    product({ id: "other-interest-and-vibe", interests: ["gaming"], vibe: ["practical"] }),
  ];

  it("keeps only products in budget and suitable for the relationship and age", () => {
    expect(shortlist(products, person(), "30s", choices).map((p) => p.id)).toEqual([
      "ok",
      "other-interest-and-vibe", // interests and vibe are left to the AI's judgement
    ]);
  });

  it("ignores age when it's not known, and leaves out excluded IDs", () => {
    expect(shortlist(products, person(), undefined, choices, ["ok"]).map((p) => p.id)).toEqual([
      "wrong-age",
      "other-interest-and-vibe",
    ]);
  });

  it("never offers alcohol for Eid, but still does for other occasions", () => {
    const withGin = [product({ id: "gin", interests: ["drinks", "home"] }), product({ id: "ok" })];
    expect(shortlist(withGin, person(), "30s", eid).map((p) => p.id)).toEqual(["ok"]);
    expect(shortlist(withGin, person(), "30s", choices).map((p) => p.id)).toEqual(["gin", "ok"]);
  });

  it("leaves out alcohol when the user says to avoid it", () => {
    const withGin = [product({ id: "gin", interests: ["drinks"] }), product({ id: "ok" })];
    const noAlcohol = { ...choices, answers: { ...NO_ANSWERS, avoid: ["alcohol"] } };
    expect(shortlist(withGin, person(), "30s", noAlcohol).map((p) => p.id)).toEqual(["ok"]);
  });

  it("finds enough products in the real catalogue for a typical request", () => {
    expect(shortlist(getCatalogue(), person(), "30s", choices).length).toBeGreaterThanOrEqual(3);
  });
});

describe("buildPrompt", () => {
  const prompt = buildPrompt(person(), "30s", choices, {
    best: [product({ id: "pour-over-kit", name: "Pour-over kit" })],
    others: [],
  });

  it("describes the person, occasion, budget and vibe, and lists the products by ID", () => {
    expect(prompt).toContain("Relationship to me: Friend");
    expect(prompt).toContain("Age range: 30s");
    expect(prompt).toContain("Other interests: climbing, coffee");
    expect(prompt).toContain("Notes: Wants to get into climbing");
    expect(prompt).toContain("The occasion: Birthday");
    expect(prompt).toContain("My budget: £15–£30");
    expect(prompt).toContain("The vibe I want: Something fun");
    expect(prompt).toContain("- pour-over-kit | Pour-over kit | interests: coffee | vibe: fun");
    expect(prompt).toContain('{"picks":[{"id":"product-id","reason":"one short reason"}]}');
  });

  it("leaves out the person's name", () => {
    expect(prompt).not.toContain("Priya");
  });

  it("explains the customs for festivals that have them, and only those", () => {
    expect(buildPrompt(person(), "30s", eid, none)).toContain("(Eidi)");
    expect(prompt).not.toContain("Customs for this occasion");
  });

  it("uses the latest quiz answers instead of ones saved earlier", () => {
    const saved = person({ interests: ["Pets", "climbing"], notes: "Lives in Leeds\nGift quiz: Loves dogs" });
    const answers = { ...NO_ANSWERS, interests: ["gaming"], extra: "Has a PS5" };
    const text = buildPrompt(saved, "30s", { ...choices, answers }, none);
    expect(text).toContain("Most into: Gaming & tech");
    expect(text).toContain("In my own words: Has a PS5");
    expect(text).toContain("Other interests: climbing");
    expect(text).toContain("Notes: Lives in Leeds");
    expect(text).not.toMatch(/Pets|Loves dogs/);
  });

  it("asks for 3 only when 3 products match", () => {
    const products = ["a", "b", "c"].map((id) => product({ id }));
    expect(buildPrompt(person(), "30s", choices, { best: products, others: [] })).toContain("Choose exactly 3");
    expect(buildPrompt(person(), "30s", choices, { best: products.slice(1), others: [] })).toContain("Choose up to 3");
  });

  it("leaves out details that are missing", () => {
    const sparse = buildPrompt(person({ interests: [], notes: "  " }), undefined, choices, none);
    expect(sparse).toContain("Age range: not known");
    expect(sparse).not.toMatch(/Other interests|Notes:|own words:/);
  });
});

describe("offeredProducts", () => {
  it("offers products that don't match only when there are own words they might suit", () => {
    const matches = { best: [product({ id: "a" })], others: [product({ id: "b" })] };
    const blank = person({ interests: [], notes: "" });
    expect(offeredProducts(blank, NO_ANSWERS, matches).others).toEqual([]);
    expect(offeredProducts(blank, { ...NO_ANSWERS, extra: "Loves dogs" }, matches).others).toHaveLength(1);
  });
});
