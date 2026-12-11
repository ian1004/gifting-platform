import { describe, expect, it } from "vitest";
import { saveProductIdea } from "./giftIdeas";
import {
  boughtProductIds,
  findProductRecord,
  fromIsoDate,
  occasionRefLabel,
  recordProductPurchase,
  recordsForPerson,
  removeRecord,
  toIsoDate,
} from "./giftRecords";
import { emptyData } from "./storage";
import type { Person } from "./types";

const dec11 = { year: 2026, month: 12, day: 11 };
const birthday = { kind: "birthday" } as const;

describe("dates", () => {
  it("converts to and from YYYY-MM-DD", () => {
    expect(toIsoDate({ year: 2026, month: 3, day: 7 })).toBe("2026-03-07");
    expect(fromIsoDate("2026-03-07")).toEqual({ year: 2026, month: 3, day: 7 });
  });
});

describe("gift history", () => {
  it("records a purchase once, with the occasion and date", () => {
    const once = recordProductPurchase(emptyData(), "p1", "mug", birthday, dec11);
    expect(once.giftRecords).toHaveLength(1);
    expect(once.giftRecords[0]).toMatchObject({
      personId: "p1",
      item: { kind: "product", productId: "mug" },
      occasion: { kind: "birthday" },
      boughtOn: "2026-12-11",
    });
    expect(recordProductPurchase(once, "p1", "mug", birthday, dec11)).toBe(once);
  });

  it("removes the saved idea for a product once it's bought, but only for that person", () => {
    let data = saveProductIdea(emptyData(), "p1", "mug");
    data = saveProductIdea(data, "p2", "mug");
    data = recordProductPurchase(data, "p1", "mug", birthday, dec11);
    expect(data.giftIdeas.map((i) => i.personId)).toEqual(["p2"]);
  });

  it("removes a record, and ignores unknown IDs", () => {
    const data = recordProductPurchase(emptyData(), "p1", "mug", birthday, dec11);
    const id = findProductRecord(data, "p1", "mug")!.id;
    expect(removeRecord(data, id).giftRecords).toEqual([]);
    expect(removeRecord(data, "nope")).toBe(data);
  });

  it("lists one person's gifts, most recent first, and the product IDs bought for them", () => {
    let data = recordProductPurchase(emptyData(), "p1", "mug", birthday, { year: 2025, month: 6, day: 1 });
    data = recordProductPurchase(data, "p2", "socks", birthday, dec11);
    data = recordProductPurchase(data, "p1", "book", { kind: "calendar", occasion: "christmas" }, dec11);
    expect(recordsForPerson(data, "p1").map((r) => r.boughtOn)).toEqual(["2026-12-11", "2025-06-01"]);
    expect(boughtProductIds(data, "p1").sort()).toEqual(["book", "mug"]);
    expect(boughtProductIds(data, "p3")).toEqual([]);
  });
});

describe("occasionRefLabel", () => {
  const person: Person = {
    id: "p1",
    name: "A",
    relationship: "friend",
    birthday: { day: 1, month: 1 },
    interests: [],
    notes: "",
    occasions: [{ id: "g", type: "other", label: "Graduation", date: { day: 1, month: 7, year: 2027 }, repeatsYearly: false }],
  };

  it("names each kind of occasion, even one that's been deleted", () => {
    expect(occasionRefLabel({ kind: "birthday" }, person)).toBe("Birthday");
    expect(occasionRefLabel({ kind: "calendar", occasion: "christmas" }, person)).toBe("Christmas");
    expect(occasionRefLabel({ kind: "personal", occasionId: "g" }, person)).toBe("Graduation");
    expect(occasionRefLabel({ kind: "personal", occasionId: "gone" }, person)).toBe("Another occasion");
  });
});
