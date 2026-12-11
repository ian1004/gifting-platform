import { describe, expect, it } from "vitest";
import { findProductIdea, ideasForPerson, removeIdea, saveProductIdea } from "./giftIdeas";
import { emptyData } from "./storage";

const monday = new Date("2026-12-07T10:00:00Z");
const tuesday = new Date("2026-12-08T10:00:00Z");

describe("saved gift ideas", () => {
  it("saves a product for a person, once", () => {
    const once = saveProductIdea(emptyData(), "p1", "mug", monday);
    expect(once.giftIdeas).toHaveLength(1);
    expect(once.giftIdeas[0]).toMatchObject({
      personId: "p1",
      item: { kind: "product", productId: "mug" },
      savedAt: "2026-12-07T10:00:00.000Z",
    });
    expect(saveProductIdea(once, "p1", "mug")).toBe(once); // already saved: unchanged
  });

  it("keeps the same product separate for different people", () => {
    const data = saveProductIdea(saveProductIdea(emptyData(), "p1", "mug"), "p2", "mug");
    expect(data.giftIdeas).toHaveLength(2);
    expect(findProductIdea(data, "p2", "mug")?.personId).toBe("p2");
    expect(findProductIdea(data, "p2", "book")).toBeUndefined();
  });

  it("removes an idea, and ignores unknown IDs", () => {
    const data = saveProductIdea(emptyData(), "p1", "mug");
    expect(removeIdea(data, data.giftIdeas[0].id).giftIdeas).toEqual([]);
    expect(removeIdea(data, "nope")).toBe(data);
  });

  it("lists one person's ideas, newest first", () => {
    let data = saveProductIdea(emptyData(), "p1", "mug", monday);
    data = saveProductIdea(data, "p2", "socks", tuesday);
    data = saveProductIdea(data, "p1", "book", tuesday);
    expect(ideasForPerson(data, "p1").map((i) => i.item)).toEqual([
      { kind: "product", productId: "book" },
      { kind: "product", productId: "mug" },
    ]);
  });
});
