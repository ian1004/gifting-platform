"use client";
/*
  Connects screens to the saved data.

  "use client" means this code runs in the browser. It has to, because localStorage only
  exists in the browser.

  Usage in a screen:
    const data = useAppData();            // null for a moment while loading, then AppData
    updateAppData(d => addPerson(d, p));  // change data; every screen using it redraws
*/
import { useSyncExternalStore } from "react";
import { createDataStore, getBrowserStorage, STORAGE_KEY, type AppData, type DataStore } from "./storage";

// One shared store for the whole app, created the first time it's needed in the browser.
let store: DataStore | null = null;

function getStore(): DataStore {
  if (!store) {
    store = createDataStore(getBrowserStorage());
    // If the app is open in another tab and that tab saves, reload here too.
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) store?.reload();
    });
  }
  return store;
}

const subscribe = (listener: () => void) => getStore().subscribe(listener);
const getSnapshot = () => getStore().getSnapshot();
// On the server there's no saved data yet, so screens show their loading state.
const getServerSnapshot = () => null;

/** The app's data, or null while it's still loading in the browser. */
export function useAppData(): AppData | null {
  // useSyncExternalStore is React's built-in way to read data that lives outside React
  // and to redraw whenever that data changes.
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Changes the app's data and saves it. */
export function updateAppData(change: (data: AppData) => AppData): void {
  getStore().update(change);
}

/** false if the browser blocks storage (e.g. some private windows): changes are lost on refresh. */
export function canSaveData(): boolean {
  return getStore().canSave;
}
