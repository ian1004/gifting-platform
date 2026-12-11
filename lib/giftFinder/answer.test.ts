import { describe, expect, it } from "vitest";
import type { Product } from "../catalogue/types";
import { checkAnswer, MAX_REASON_LENGTH } from "./answer";

function product(id: string): Product {
  return {
    id,
    name: id,
    image: "/catalogue/placeholder.svg",
    url: `https://example.com/${id}`,
    priceBand: "15-30",
    interests: ["coffee"],
    ageRange: ["30s"],
    vibe: ["fun"],
    suitableFor: ["friend"],
    placeholder: true,
  };
}

const offered = ["a", "b", "c", "d"].map(product);
const ids = (answer: ReturnType<typeof checkAnswer>) => (answer.ok ? answer.picks.map((p) => p.product.id) : answer);

describe("checkAnswer", () => {
  it("reads a clean reply", () => {
    const answer = checkAnswer('{"picks":[{"id":"a","reason":"Fun"},{"id":"b","reason":"Useful"},{"id":"c","reason":"Nice"}]}', offered);
    expect(answer).toEqual({
      ok: true,
      dropped: 0,
      picks: [
        { product: offered[0], reason: "Fun" },
        { product: offered[1], reason: "Useful" },
        { product: offered[2], reason: "Nice" },
      ],
    });
  });

  it("finds the JSON inside chat text and code fences", () => {
    const reply = 'Sure! Here are my picks:\n```json\n{"picks":[{"id":"a","reason":"x"}]}\n```\nHope that helps {:';
    expect(ids(checkAnswer(reply, offered))).toEqual(["a"]);
  });

  it("accepts a bare list", () => {
    expect(ids(checkAnswer('[{"id":"b","reason":"x"}]', offered))).toEqual(["b"]);
  });

  it("drops invented IDs, products we didn't offer, repeats and malformed items, and counts them", () => {
    const reply = '{"picks":[{"id":"made-up"},{"id":"a"},{"id":"a"},{"id":42},"c"]}';
    const answer = checkAnswer(reply, offered);
    expect(ids(answer)).toEqual(["a"]);
    expect(answer.ok && answer.dropped).toBe(2); // of the first 3 asked for, 2 were unusable
  });

  it("keeps at most 3, trims IDs, tidies and shortens reasons", () => {
    const long = "word ".repeat(100);
    const reply = JSON.stringify({
      picks: [{ id: " a ", reason: "  two\n lines " }, { id: "b" }, { id: "c", reason: long }, { id: "d" }],
    });
    const answer = checkAnswer(reply, offered);
    expect(ids(answer)).toEqual(["a", "b", "c"]);
    if (!answer.ok) return;
    expect(answer.picks[0].reason).toBe("two lines");
    expect(answer.picks[1].reason).toBe("");
    expect(answer.picks[2].reason.length).toBe(MAX_REASON_LENGTH);
    expect(answer.picks[2].reason.endsWith("…")).toBe(true);
  });

  it("explains when the reply can't be used", () => {
    expect(checkAnswer("I can't help with that.", offered).ok).toBe(false);
    expect(checkAnswer('{"picks": [', offered).ok).toBe(false);
    expect(checkAnswer('{"picks":[]}', offered).ok).toBe(false);
    expect(checkAnswer('{"picks":[{"id":"nope"}]}', offered)).toEqual({
      ok: false,
      error: "None of the picks matched our products. Try asking Claude again.",
    });
  });
});
