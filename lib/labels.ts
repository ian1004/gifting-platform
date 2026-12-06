/* Human-friendly names for values stored in code form, e.g. "grandparent" → "Grandparent". */
import type { AgeRange, Relationship } from "./types";

export const RELATIONSHIP_LABELS: Record<Relationship, string> = {
  partner: "Partner",
  parent: "Parent",
  sibling: "Sibling",
  child: "Child",
  grandparent: "Grandparent",
  friend: "Friend",
  colleague: "Colleague",
  other: "Other",
};

export const AGE_RANGE_LABELS: Record<AgeRange, string> = {
  child: "Child (under 13)",
  teen: "Teen (13–19)",
  "20s": "20s",
  "30s": "30s",
  "40s": "40s",
  "50s": "50s",
  "60+": "60+",
};
