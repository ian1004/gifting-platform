/*
  The shape of a catalogue product and the values each field may contain.
  The products themselves live in catalogue/products.csv (see catalogue/README.md).
*/
import type { AgeRange, Relationship } from "../types";

export const PRICE_BANDS = ["under-15", "15-30", "30-60", "60+"] as const;
export type PriceBand = (typeof PRICE_BANDS)[number];

/** Shown on screen instead of exact prices (Amazon is strict about out-of-date prices). */
export const PRICE_BAND_LABELS: Record<PriceBand, string> = {
  "under-15": "Under £15",
  "15-30": "£15–£30",
  "30-60": "£30–£60",
  "60+": "£60+",
};

export const VIBES = ["practical", "fun", "thoughtful", "treat"] as const;
export type Vibe = (typeof VIBES)[number];

/** The fixed set of interest tags products can have. The gift finder matches people's interests to these. */
export const INTEREST_TAGS = [
  "art",
  "baking",
  "coffee",
  "cooking",
  "crafts",
  "drinks",
  "fashion",
  "film",
  "fitness",
  "gaming",
  "gardening",
  "home",
  "music",
  "outdoors",
  "pets",
  "photography",
  "reading",
  "running",
  "skincare",
  "sport",
  "tea",
  "tech",
  "travel",
  "wellbeing",
] as const;
export type InterestTag = (typeof INTEREST_TAGS)[number];

export type Product = {
  /** Permanent short code, lowercase with dashes, e.g. "pour-over-coffee-kit". Never reuse or change one. */
  id: string;
  name: string;
  /** "/catalogue/…" for an image in public/, or a full https:// address. */
  image: string;
  /** Where to buy it. Plain link; an affiliate tag is added (if switched on) by productLink(). */
  url: string;
  priceBand: PriceBand;
  interests: InterestTag[];
  ageRange: AgeRange[];
  vibe: Vibe[];
  suitableFor: Relationship[];
  /** true for made-up products used while building. Shown with a "Placeholder" badge. */
  placeholder: boolean;
};
