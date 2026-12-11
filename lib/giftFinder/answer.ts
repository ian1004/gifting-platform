/*
  Gift finder, part 2 of 2: checking the AI's reply.

  Never trust what an AI sends back. It may wrap the JSON in chat ("Sure! Here you go…") or in
  code fences, repeat a product, or invent an ID. So we:
    1. find the JSON inside the reply, whatever surrounds it;
    2. keep only picks whose ID is one of the products we offered (the shortlist), so nothing
       outside the catalogue, the budget or the person's suitability can ever be shown;
    3. drop repeats and keep at most PICK_COUNT.
*/
import type { Product } from "../catalogue/types";
import { PICK_COUNT } from "./prompt";

export type Pick = { product: Product; reason: string };

export type CheckedAnswer =
  | { ok: true; picks: Pick[]; /** How many of the picks asked for were unusable (invented, repeated…), so fewer are shown. */ dropped: number }
  | { ok: false; error: string };

/** Longest reason we show; anything longer is cut short. */
export const MAX_REASON_LENGTH = 160;

/** Reads the reply pasted from the AI. `offered` is the shortlist that was in the prompt. */
export function checkAnswer(reply: string, offered: Product[]): CheckedAnswer {
  const json = extractJson(reply);
  if (json === undefined) {
    return { ok: false, error: "That doesn't look like the reply. Copy Claude's whole answer and paste it here." };
  }

  // Accept {"picks":[…]} as asked, or just the list […].
  const raw = Array.isArray(json) ? json : isObject(json) ? json.picks : undefined;
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "The reply has no picks in it. Try asking Claude again." };
  }

  const byId = new Map(offered.map((p) => [p.id, p]));
  const picks: Pick[] = [];
  for (const item of raw) {
    if (!isObject(item) || typeof item.id !== "string") continue;
    const product = byId.get(item.id.trim());
    if (!product || picks.some((p) => p.product.id === product.id)) continue;
    picks.push({ product, reason: cleanReason(item.reason) });
    if (picks.length === PICK_COUNT) break;
  }

  if (picks.length === 0) {
    return { ok: false, error: "None of the picks matched our products. Try asking Claude again." };
  }
  return { ok: true, picks, dropped: Math.min(raw.length, PICK_COUNT) - picks.length };
}

/** The first JSON object or list in the text, or undefined if there isn't one that parses. */
function extractJson(text: string): unknown {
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

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanReason(reason: unknown): string {
  if (typeof reason !== "string") return "";
  const text = reason.replace(/\s+/g, " ").trim();
  return text.length > MAX_REASON_LENGTH ? `${text.slice(0, MAX_REASON_LENGTH - 1).trimEnd()}…` : text;
}
