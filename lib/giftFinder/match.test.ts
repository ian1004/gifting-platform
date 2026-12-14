import { describe, expect, it } from "vitest";
import type { Product } from "../catalogue/types";
import { matchProducts } from "./match";
import { NO_ANSWERS } from "./quiz";

const product = (id: string, interests: Product["interests"], vibe: Product["vibe"]): Product => ({
  id,
  name: id,
  image: "/x.svg",
  url: "https://example.com/x",
  priceBand: "15-30",
  interests,
  ageRange: ["30s"],
  vibe,
  suitableFor: ["friend"],
  placeholder: true,
});

const products = [
  product("drill", ["home"], ["fun"]),
  product("mug", ["coffee"], ["practical"]),
  product("beans", ["tea"], ["fun"]),
  product("travel-cup", ["coffee", "travel"], ["practical"]),
];
const ids = (list: Product[]) => list.map((p) => p.id);

describe("matchProducts", () => {
  it("keeps only products for the chosen interests, best match first", () => {
    const { best, others } = matchProducts(products, { ...NO_ANSWERS, interests: ["coffee", "outdoors"], vibe: ["fun"] });
    expect(ids(best)).toEqual(["travel-cup", "beans", "mug"]); // two interests, then one + fun, then one
    expect(ids(others)).toEqual(["drill"]); // fun, but not something they're into
  });

  it("uses the sort of gift when interests are skipped, and everything when both are", () => {
    expect(ids(matchProducts(products, { ...NO_ANSWERS, vibe: ["fun"] }).best)).toEqual(["drill", "beans"]);
    expect(matchProducts(products, NO_ANSWERS).best).toHaveLength(4);
  });
});
