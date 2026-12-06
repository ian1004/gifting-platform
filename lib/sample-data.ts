/*
  EXAMPLE DATA ONLY: made-up people, lists and gifts, used while building screens.
  It also proves the shapes in lib/types.ts work: if anything here doesn't fit,
  TypeScript reports an error.
*/
import type { GiftIdea, GiftRecord, PeopleList, Person } from "./types";

export const samplePeople: Person[] = [
  {
    id: "person-priya",
    name: "Priya",
    relationship: "sibling",
    birthday: { day: 12, month: 12, year: 1996 },
    interests: ["yoga", "baking", "travel"],
    notes: "Just moved into a new flat.",
    occasions: [],
  },
  {
    id: "person-sam",
    name: "Sam",
    relationship: "friend",
    birthday: { day: 3, month: 3 }, // year unknown, so age range is given instead
    ageRange: "30s",
    interests: ["coffee", "running"],
    notes: "Wants to get into climbing.",
    occasions: [],
  },
  {
    id: "person-mum",
    name: "Mum",
    relationship: "parent",
    birthday: { day: 21, month: 6, year: 1965 },
    interests: ["gardening", "crime novels"],
    notes: "",
    occasions: [
      {
        id: "occ-mum-anniversary",
        type: "anniversary",
        label: "Mum & Dad's anniversary",
        date: { day: 14, month: 8, year: 1990 },
        repeatsYearly: true,
      },
    ],
  },
  {
    id: "person-tom",
    name: "Tom",
    relationship: "colleague",
    birthday: { day: 19, month: 12 },
    ageRange: "20s",
    interests: ["football", "gaming"],
    notes: "",
    occasions: [
      {
        id: "occ-tom-graduation",
        type: "other",
        label: "Graduation",
        date: { day: 10, month: 7, year: 2027 },
        repeatsYearly: false,
      },
    ],
  },
];

export const sampleLists: PeopleList[] = [
  { id: "list-family", name: "Family", personIds: ["person-priya", "person-mum"] },
  { id: "list-work", name: "Work", personIds: ["person-tom"] },
  {
    id: "list-christmas",
    name: "Christmas",
    personIds: ["person-priya", "person-mum", "person-sam"],
    occasion: "christmas",
  },
  { id: "list-mothers-day", name: "Mother's Day", personIds: ["person-mum"], occasion: "mothers-day" },
];

export const sampleGiftIdeas: GiftIdea[] = [
  {
    id: "idea-sam-climbing",
    personId: "person-sam",
    item: { kind: "custom", title: "Beginner bouldering session" },
    note: "Ties in with wanting to try climbing.",
    savedAt: "2026-11-20T18:00:00.000Z",
  },
];

export const sampleGiftRecords: GiftRecord[] = [
  {
    id: "record-priya-2025",
    personId: "person-priya",
    item: { kind: "custom", title: "Yoga mat" },
    occasion: { kind: "birthday" },
    boughtOn: "2025-12-01",
  },
  {
    id: "record-mum-xmas-2025",
    personId: "person-mum",
    item: { kind: "custom", title: "Gardening gloves and kneeler" },
    occasion: { kind: "calendar", occasion: "christmas" },
    boughtOn: "2025-12-15",
  },
];
