/*
  Message writer, part 2 of 2: checking the AI's reply.

  Finds the JSON in the reply, keeps up to MESSAGE_COUNT different, non-empty messages, and puts
  the person's real first name where the AI wrote [NAME].
*/
import { extractJson, isObject, tidyText } from "../ai/json";
import { MESSAGE_COUNT } from "./prompt";

/** Longest message we accept; anything longer is cut short. WhatsApp messages should be short anyway. */
export const MAX_MESSAGE_LENGTH = 600;

export type CheckedMessages = { ok: true; messages: string[] } | { ok: false; error: string };

export function checkMessages(reply: string, firstName: string): CheckedMessages {
  const json = extractJson(reply);
  if (json === undefined) {
    return { ok: false, error: "That doesn't look like the reply. Copy Claude's whole answer and paste it here." };
  }

  // Accept {"messages":[…]} as asked, or just the list […].
  const raw = Array.isArray(json) ? json : isObject(json) ? json.messages : undefined;
  if (!Array.isArray(raw)) {
    return { ok: false, error: "The reply has no messages in it. Try asking Claude again." };
  }

  const messages: string[] = [];
  for (const item of raw) {
    // A plain string as asked, or {"text": "…"} if the AI got creative.
    const text = tidyText(isObject(item) ? item.text ?? item.message : item, MAX_MESSAGE_LENGTH);
    if (text === "") continue;
    const named = fillName(text, firstName);
    if (!messages.includes(named)) messages.push(named);
    if (messages.length === MESSAGE_COUNT) break;
  }

  if (messages.length === 0) {
    return { ok: false, error: "The reply has no messages in it. Try asking Claude again." };
  }
  return { ok: true, messages };
}

/** Puts the first name where the AI wrote [NAME] (also tolerating [name], {NAME} and <NAME>). */
export function fillName(text: string, firstName: string): string {
  return text.replace(/[[{<]\s*name\s*[\]}>]/gi, firstName || "you");
}
