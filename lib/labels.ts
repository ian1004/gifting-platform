/* Human-friendly names for values stored in code form, e.g. "grandparent" → "Grandparent". */
import type { Relationship } from "./types";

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
