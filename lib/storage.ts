/*
  Saving and loading the app's data.

  This is the ONLY file that knows where data is kept. Today that's the browser's
  localStorage. In Phase 4 we swap the inside of this file for a real database, and the
  rest of the app doesn't change.

  Everything is saved together as one bundle (AppData) under one key, as text (JSON).
*/
import type { GiftIdea, GiftRecord, PeopleList, Person, SentMessage } from "./types";

export const STORAGE_KEY = "gifting-app:data";

/**
 * Bump this when a data shape changes, and add an upgrade step in `parseSavedData`
 * so data saved by an older version of the app still loads.
 */
export const CURRENT_VERSION = 1;

export type AppData = {
  version: typeof CURRENT_VERSION;
  people: Person[];
  lists: PeopleList[];
  giftIdeas: GiftIdea[];
  giftRecords: GiftRecord[];
  sentMessages: SentMessage[];
};

export function emptyData(): AppData {
  return { version: CURRENT_VERSION, people: [], lists: [], giftIdeas: [], giftRecords: [], sentMessages: [] };
}

/** The two things we need from localStorage. Tests pass in a pretend version of this. */
export type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

// ---------------------------------------------------------------------------
// Reading saved text
// ---------------------------------------------------------------------------

export type ParseResult =
  | { ok: true; data: AppData }
  | { ok: false; reason: "unreadable" | "newer-version" };

/** Turns saved text back into AppData. Never throws. */
export function parseSavedData(text: string | null): ParseResult {
  if (text === null) return { ok: true, data: emptyData() }; // nothing saved yet

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: "unreadable" };
  }

  if (typeof raw !== "object" || raw === null || !("version" in raw)) {
    return { ok: false, reason: "unreadable" };
  }
  const saved = raw as Record<string, unknown>;

  // Saved by a newer version of the app than this one: don't guess, and don't overwrite it.
  if (typeof saved.version !== "number" || saved.version > CURRENT_VERSION) {
    return { ok: false, reason: "newer-version" };
  }

  // Future upgrade steps go here, e.g. `if (saved.version === 1) { …convert to 2… }`.

  const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
  return {
    ok: true,
    data: {
      version: CURRENT_VERSION,
      people: list<Person>(saved.people),
      lists: list<PeopleList>(saved.lists),
      giftIdeas: list<GiftIdea>(saved.giftIdeas),
      giftRecords: list<GiftRecord>(saved.giftRecords),
      // Added after version 1 shipped. Older saved data has none, so it gets an empty list:
      // adding a new list like this doesn't need a version change.
      sentMessages: list<SentMessage>(saved.sentMessages),
    },
  };
}

// ---------------------------------------------------------------------------
// The data store
// ---------------------------------------------------------------------------

/**
 * Holds the current data in memory, saves every change, and tells anyone listening
 * (e.g. the screens) when something changed.
 */
export type DataStore = {
  /** The current data. Returns the same object until something changes. */
  getSnapshot(): AppData;
  /** Registers a function to call after every change. Returns a function that unregisters it. */
  subscribe(listener: () => void): () => void;
  /**
   * Changes the data. Pass a function that receives the current data and returns the new data,
   * e.g. `update(data => addPerson(data, person))`. Saves automatically.
   */
  update(change: (data: AppData) => AppData): void;
  /** Re-reads saved data, e.g. after another browser tab changed it. */
  reload(): void;
  /** false if the browser blocks storage: the app still works, but forgets on refresh. */
  readonly canSave: boolean;
};

/** Creates a store. Pass `null` for storage to keep data in memory only. */
export function createDataStore(storage: KeyValueStore | null): DataStore {
  const listeners = new Set<() => void>();
  let data = read();

  function read(): AppData {
    if (!storage) return emptyData();
    let text: string | null;
    try {
      text = storage.getItem(STORAGE_KEY);
    } catch {
      return emptyData();
    }
    const result = parseSavedData(text);
    if (result.ok) return result.data;

    // Can't use the saved data. Keep a copy under a separate key so nothing is lost, then start fresh.
    try {
      storage.setItem(`${STORAGE_KEY}:backup:${Date.now()}`, text ?? "");
    } catch {
      // Storage full or blocked: nothing more we can do safely.
    }
    console.warn(`Saved data was ${result.reason}; a backup copy was kept and the app started fresh.`);
    return emptyData();
  }

  function write() {
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      // Usually means storage is full. The change still shows on screen for this visit.
      console.error("Could not save data", error);
    }
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  return {
    getSnapshot: () => data,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update(change) {
      const next = change(data);
      if (next === data) return; // nothing changed
      data = next;
      write();
      notify();
    },
    reload() {
      data = read();
      notify();
    },
    canSave: storage !== null,
  };
}

/**
 * Returns the browser's localStorage if it's usable, otherwise null.
 * Some private-browsing windows block it, and the server (where pages are first built) has none.
 */
export function getBrowserStorage(): KeyValueStore | null {
  try {
    if (typeof window === "undefined") return null;
    const storage = window.localStorage;
    const probe = `${STORAGE_KEY}:probe`;
    storage.setItem(probe, "1");
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}
