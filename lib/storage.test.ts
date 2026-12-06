import { describe, expect, it } from "vitest";
import {
  CURRENT_VERSION,
  STORAGE_KEY,
  createDataStore,
  emptyData,
  parseSavedData,
  type KeyValueStore,
} from "./storage";
import { addPerson, createPerson } from "./people";

/** A pretend localStorage that keeps everything in a normal JavaScript Map. */
function fakeStorage(initial: Record<string, string> = {}): KeyValueStore & { items: Map<string, string> } {
  const items = new Map(Object.entries(initial));
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
}

const priya = () => createPerson({ name: "Priya", relationship: "sibling", birthday: { day: 12, month: 12 } });

describe("parseSavedData", () => {
  it("starts empty when nothing has been saved", () => {
    expect(parseSavedData(null)).toEqual({ ok: true, data: emptyData() });
  });

  it("rejects text that isn't valid JSON", () => {
    expect(parseSavedData("{not json")).toEqual({ ok: false, reason: "unreadable" });
  });

  it("rejects data saved by a newer version of the app", () => {
    const text = JSON.stringify({ ...emptyData(), version: CURRENT_VERSION + 1 });
    expect(parseSavedData(text)).toEqual({ ok: false, reason: "newer-version" });
  });

  it("fills in any missing parts with empty lists", () => {
    const result = parseSavedData(JSON.stringify({ version: 1, people: [] }));
    expect(result).toEqual({ ok: true, data: emptyData() });
  });
});

describe("createDataStore", () => {
  it("saves a change and loads it back in a fresh store", () => {
    const storage = fakeStorage();
    const person = priya();

    createDataStore(storage).update((d) => addPerson(d, person));

    const reopened = createDataStore(storage);
    expect(reopened.getSnapshot().people).toEqual([person]);
  });

  it("tells listeners about changes, and stops after unsubscribing", () => {
    const store = createDataStore(fakeStorage());
    let calls = 0;
    const unsubscribe = store.subscribe(() => calls++);

    store.update((d) => addPerson(d, priya()));
    unsubscribe();
    store.update((d) => addPerson(d, priya()));

    expect(calls).toBe(1);
  });

  it("does nothing when an update returns the same data", () => {
    const storage = fakeStorage();
    const store = createDataStore(storage);
    let calls = 0;
    store.subscribe(() => calls++);

    store.update((d) => d);

    expect(calls).toBe(0);
    expect(storage.items.has(STORAGE_KEY)).toBe(false);
  });

  it("keeps a backup of unreadable data instead of losing it", () => {
    const storage = fakeStorage({ [STORAGE_KEY]: "{broken" });

    const store = createDataStore(storage);

    expect(store.getSnapshot()).toEqual(emptyData());
    const backups = [...storage.items].filter(([key]) => key.startsWith(`${STORAGE_KEY}:backup:`));
    expect(backups).toHaveLength(1);
    expect(backups[0][1]).toBe("{broken");
  });

  it("still works in memory when storage is blocked", () => {
    const store = createDataStore(null);
    store.update((d) => addPerson(d, priya()));
    expect(store.canSave).toBe(false);
    expect(store.getSnapshot().people).toHaveLength(1);
  });

  it("keeps working on screen if saving fails (e.g. storage full)", () => {
    const storage: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    const store = createDataStore(storage);
    const originalError = console.error;
    console.error = () => {}; // silence the expected error message in test output

    store.update((d) => addPerson(d, priya()));

    console.error = originalError;
    expect(store.getSnapshot().people).toHaveLength(1);
  });
});
