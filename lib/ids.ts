import type { Id } from "./types";

/** Makes a new unique ID using the browser's (and Node's) built-in random ID generator. */
export function newId(): Id {
  return crypto.randomUUID();
}
