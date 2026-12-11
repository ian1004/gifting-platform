/*
  Messages sent from the message writer. We can't see whether the user really sent a message
  on WhatsApp, so tapping "Send on WhatsApp" or "Copy" counts as sent.

  Like the other actions, each returns NEW data rather than changing the old data in place.
*/
import { newId } from "./ids";
import type { AppData } from "./storage";
import type { Id, MessageTone, OccasionRef, SentMessage } from "./types";

export type NewSentMessage = { personId: Id; occasion: OccasionRef; tone: MessageTone; text: string };

/**
 * Records a sent message. If the same text was already recorded for this person on the same day
 * (e.g. they tapped Copy and then Send on WhatsApp), it isn't recorded twice.
 */
export function recordSentMessage(data: AppData, message: NewSentMessage, now = new Date()): AppData {
  const text = message.text.trim();
  if (text === "") return data;
  const sentAt = now.toISOString();
  const day = sentAt.slice(0, 10);
  const already = data.sentMessages.some(
    (m) => m.personId === message.personId && m.text === text && m.sentAt.slice(0, 10) === day,
  );
  if (already) return data;
  const record: SentMessage = { ...message, text, id: newId(), sentAt };
  return { ...data, sentMessages: [...data.sentMessages, record] };
}

export function removeSentMessage(data: AppData, id: Id): AppData {
  if (!data.sentMessages.some((m) => m.id === id)) return data;
  return { ...data, sentMessages: data.sentMessages.filter((m) => m.id !== id) };
}

/** This person's sent messages, newest first. */
export function messagesForPerson(data: AppData, personId: Id): SentMessage[] {
  return data.sentMessages
    .filter((m) => m.personId === personId)
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}
