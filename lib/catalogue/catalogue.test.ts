import { describe, expect, it } from "vitest";
import { matchProducts } from "../giftFinder/match";
import { NO_ANSWERS, QUESTIONS } from "../giftFinder/quiz";
import { getCatalogue, getProduct, isCatalogueProduct } from "./catalogue";
import { parseCsv } from "./csv";
import { productLink } from "./links";
import { COLUMNS, parseCatalogue } from "./parse";
import { INTEREST_TAGS, PRICE_BANDS, VIBES } from "./types";

describe("parseCsv", () => {
  it("reads quoted cells with commas, doubled quotes and line breaks", () => {
    const text = '﻿a,b,c\r\n"1,000 pieces","say ""hi""","two\nlines"\r\n\r\n';
    expect(parseCsv(text)).toEqual([
      ["a", "b", "c"],
      ["1,000 pieces", 'say "hi"', "two\nlines"],
    ]);
  });
});

const header = COLUMNS.join(",");
const goodRow =
  "mug,Travel mug,/catalogue/placeholder.svg,https://example.com/placeholder/mug,under-15,coffee|travel,all,practical,all,yes";

describe("parseCatalogue", () => {
  it("turns a row into a product, expanding 'all'", () => {
    const { products, errors } = parseCatalogue(`${header}\n${goodRow}`);
    expect(errors).toEqual([]);
    expect(products[0]).toMatchObject({
      id: "mug",
      priceBand: "under-15",
      interests: ["coffee", "travel"],
      ageRange: ["child", "teen", "20s", "30s", "40s", "50s", "60+"],
      placeholder: true,
    });
    expect(products[0].suitableFor).toHaveLength(8);
  });

  it("names the row, product and problem for each mistake", () => {
    const bad =
      "Bad ID,,nope,http://insecure.com,cheap,coffee|knitting,,fancy,cousin,maybe";
    const { products, errors } = parseCatalogue(`${header}\n${goodRow}\n${bad}\n${goodRow}`);
    expect(products).toEqual([]); // nothing is used until every mistake is fixed
    expect(errors).toEqual([
      'Row 3 (Bad ID), id: "Bad ID" must be lowercase letters, numbers and dashes, e.g. "pour-over-coffee-kit".',
      "Row 3 (Bad ID), name: missing.",
      'Row 3 (Bad ID), image: "nope" must start with "/" (a file in public/) or "https://".',
      'Row 3 (Bad ID), url: "http://insecure.com" must be a full address starting with "https://".',
      'Row 3 (Bad ID), priceBand: "cheap" isn\'t allowed. Use under-15, 15-30, 30-60, 60+.',
      expect.stringContaining('Row 3 (Bad ID), interests: "knitting" isn\'t allowed.'),
      'Row 3 (Bad ID), ageRange: needs at least one value (or "all").',
      expect.stringContaining('Row 3 (Bad ID), vibe: "fancy" isn\'t allowed.'),
      expect.stringContaining('Row 3 (Bad ID), suitableFor: "cousin" isn\'t allowed.'),
      'Row 3 (Bad ID), placeholder: "maybe" must be yes or no.',
      'Row 4 (mug), id: "mug" is used more than once. Every product needs its own id.',
    ]);
  });

  it("never allows alcohol for under-18s", () => {
    const gin = "gin,Gin set,/x.svg,https://example.com/gin,30-60,drinks,teen|20s,treat,all,yes";
    expect(parseCatalogue(`${header}\n${gin}`).errors).toEqual([
      'Row 2 (gin), ageRange: products tagged "drinks" can\'t include child or teen.',
    ]);
  });

  it("reports missing columns", () => {
    expect(parseCatalogue("id,name\nmug,Mug").errors[0]).toMatch(/^Missing column\(s\): image, url/);
  });
});

describe("the real catalogue (catalogue/products.csv)", () => {
  const products = getCatalogue();

  it("has no mistakes and 110 products", () => {
    expect(products).toHaveLength(110);
  });

  it("is spread across every price band, vibe and interest", () => {
    for (const band of PRICE_BANDS) expect(products.filter((p) => p.priceBand === band).length).toBeGreaterThanOrEqual(10);
    for (const vibe of VIBES) expect(products.filter((p) => p.vibe.includes(vibe)).length).toBeGreaterThanOrEqual(10);
    for (const tag of INTEREST_TAGS) expect(products.some((p) => p.interests.includes(tag)), tag).toBe(true);
  });

  // If this fails after editing the spreadsheet, that interest and budget needs more products.
  it("has 3 gifts for every quiz interest at every budget, for an adult friend", () => {
    const forFriend = products.filter((p) => p.suitableFor.includes("friend") && p.ageRange.includes("20s"));
    const gaps = QUESTIONS[0].options.flatMap((interest) =>
      PRICE_BANDS.flatMap((band) => {
        const inBand = forFriend.filter((p) => p.priceBand === band);
        const count = matchProducts(inBand, { ...NO_ANSWERS, interests: [interest.value] }).best.length;
        return count < 3 ? [`${interest.label}, ${band}: only ${count}`] : [];
      }),
    );
    expect(gaps).toEqual([]);
  });

  it("has something for children and teens", () => {
    expect(products.filter((p) => p.ageRange.includes("child")).length).toBeGreaterThanOrEqual(5);
    expect(products.filter((p) => p.ageRange.includes("teen")).length).toBeGreaterThanOrEqual(10);
  });

  it("marks every current product as a placeholder with a non-Amazon link", () => {
    for (const p of products) {
      expect(p.placeholder).toBe(true);
      expect(new URL(p.url).hostname).toBe("example.com");
    }
  });

  it("looks products up by ID and rejects made-up IDs", () => {
    expect(getProduct("pour-over-coffee-kit")?.name).toBe("Pour-over coffee kit");
    expect(isCatalogueProduct("pour-over-coffee-kit")).toBe(true);
    expect(isCatalogueProduct("golden-unicorn-9000")).toBe(false);
  });
});

describe("productLink", () => {
  const amazon = { url: "https://www.amazon.co.uk/dp/B000TEST" };
  const other = { url: "https://example.com/placeholder/mug" };

  it("leaves links alone while affiliate links are switched off", () => {
    expect(productLink(amazon, { enabled: false, amazonTag: "ourtag-21" })).toBe(amazon.url);
  });

  it("adds the tag to Amazon links only, once switched on", () => {
    const on = { enabled: true, amazonTag: "ourtag-21" };
    expect(productLink(amazon, on)).toBe("https://www.amazon.co.uk/dp/B000TEST?tag=ourtag-21");
    expect(productLink(other, on)).toBe(other.url);
    expect(productLink({ url: "https://amazon.co.uk.evil.com/x" }, on)).toBe("https://amazon.co.uk.evil.com/x");
  });

  it("uses the app's config by default, which is currently off", () => {
    expect(productLink(amazon)).toBe(amazon.url);
  });
});
