/*
  Reading JSON out of an AI's reply. Shared by the gift finder and the message writer.

  AIs often wrap the JSON we asked for in chat ("Sure! Here you go…") or in ``` code fences,
  so we look for the JSON inside the text rather than expecting the reply to be only JSON.
*/

/** The first JSON object or list in the text, or undefined if there isn't one that parses. */
export function extractJson(text: string): unknown {
  const start = text.search(/[{[]/);
  if (start === -1) return undefined;
  const closing = text[start] === "{" ? "}" : "]";
  // Try the longest candidate first (up to the last closing bracket), then shorter ones,
  // so text after the JSON (e.g. "Hope that helps!" or a closing ```) doesn't matter.
  for (let end = text.lastIndexOf(closing); end > start; end = text.lastIndexOf(closing, end - 1)) {
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      // not valid yet; try a shorter piece
    }
  }
  return undefined;
}

/** true for a plain object like {"a": 1} (not a list, not null). */
export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Squashes runs of spaces and line breaks into single spaces, trims, and cuts to `max` characters with "…". */
export function tidyText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
