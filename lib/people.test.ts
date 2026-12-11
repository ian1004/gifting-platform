import { describe, expect, it } from "vitest";
import { addPerson, createPerson, deletePerson, updatePerson } from "./people";
import { emptyData, type AppData } from "./storage";

const sam = createPerson({ name: "  Sam ", relationship: "friend", birthday: { day: 3, month: 3 } });
const mum = createPerson({ name: "Mum", relationship: "parent", birthday: { day: 21, month: 6 } });

function dataWithSamAndMum(): AppData {
  return {
    ...emptyData(),
    people: [sam, mum],
    lists: [
      { id: "list-1", name: "Christmas", personIds: [sam.id, mum.id], occasion: "christmas" },
      { id: "list-2", name: "Family", personIds: [mum.id] },
    ],
    giftIdeas: [
      { id: "idea-1", personId: sam.id, item: { kind: "custom", title: "Climbing session" }, savedAt: "2026-12-01T10:00:00.000Z" },
      { id: "idea-2", personId: mum.id, item: { kind: "custom", title: "Seeds" }, savedAt: "2026-12-01T10:00:00.000Z" },
    ],
    giftRecords: [
      { id: "rec-1", personId: sam.id, item: { kind: "custom", title: "Mug" }, occasion: { kind: "birthday" }, boughtOn: "2026-02-20" },
    ],
    sentMessages: [
      { id: "msg-1", personId: sam.id, occasion: { kind: "birthday" }, tone: "short", text: "HBD Sam", sentAt: "2026-03-03T09:00:00.000Z" },
      { id: "msg-2", personId: mum.id, occasion: { kind: "birthday" }, tone: "heartfelt", text: "Love you Mum", sentAt: "2026-06-21T09:00:00.000Z" },
    ],
  };
}

describe("createPerson", () => {
  it("fills in defaults, tidies the name and gives a unique ID", () => {
    expect(sam).toMatchObject({ name: "Sam", interests: [], notes: "", occasions: [] });
    expect(sam.id).not.toBe(mum.id);
  });
});

describe("addPerson", () => {
  it("adds without changing the original data", () => {
    const before = emptyData();
    const after = addPerson(before, sam);
    expect(after.people).toEqual([sam]);
    expect(before.people).toEqual([]);
  });
});

describe("updatePerson", () => {
  it("changes only the given fields of the right person", () => {
    const after = updatePerson(dataWithSamAndMum(), sam.id, { notes: "Loves oat lattes" });
    expect(after.people[0]).toEqual({ ...sam, notes: "Loves oat lattes" });
    expect(after.people[1]).toBe(mum);
  });

  it("returns the same data when the person doesn't exist", () => {
    const data = dataWithSamAndMum();
    expect(updatePerson(data, "nobody", { notes: "x" })).toBe(data);
  });
});

describe("deletePerson", () => {
  it("removes the person from people, every list, their ideas, gift history and sent messages", () => {
    const after = deletePerson(dataWithSamAndMum(), sam.id);

    expect(after.people).toEqual([mum]);
    expect(after.lists.map((l) => l.personIds)).toEqual([[mum.id], [mum.id]]);
    expect(after.giftIdeas.map((i) => i.id)).toEqual(["idea-2"]);
    expect(after.giftRecords).toEqual([]);
    expect(after.sentMessages.map((m) => m.id)).toEqual(["msg-2"]);
  });

  it("returns the same data when the person doesn't exist", () => {
    const data = dataWithSamAndMum();
    expect(deletePerson(data, "nobody")).toBe(data);
  });
});
