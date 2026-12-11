import { describe, expect, it } from "vitest";
import { messagesForPerson, recordSentMessage, removeSentMessage, type NewSentMessage } from "./sentMessages";
import { emptyData } from "./storage";

const message: NewSentMessage = { personId: "p1", occasion: { kind: "birthday" }, tone: "short", text: " HBD Sam! " };
const morning = new Date("2026-12-11T09:00:00Z");
const evening = new Date("2026-12-11T20:00:00Z");
const nextDay = new Date("2026-12-12T09:00:00Z");

describe("sent messages", () => {
  it("records a message, tidied, with the time", () => {
    const data = recordSentMessage(emptyData(), message, morning);
    expect(data.sentMessages).toHaveLength(1);
    expect(data.sentMessages[0]).toMatchObject({
      personId: "p1",
      tone: "short",
      text: "HBD Sam!",
      sentAt: "2026-12-11T09:00:00.000Z",
    });
  });

  it("doesn't record the same text twice on one day, but does on another day or for another person", () => {
    const once = recordSentMessage(emptyData(), message, morning);
    expect(recordSentMessage(once, message, evening)).toBe(once);
    expect(recordSentMessage(once, message, nextDay).sentMessages).toHaveLength(2);
    expect(recordSentMessage(once, { ...message, personId: "p2" }, evening).sentMessages).toHaveLength(2);
  });

  it("ignores empty text", () => {
    const data = emptyData();
    expect(recordSentMessage(data, { ...message, text: "   " })).toBe(data);
  });

  it("lists one person's messages newest first, and removes one", () => {
    let data = recordSentMessage(emptyData(), { ...message, text: "first" }, morning);
    data = recordSentMessage(data, { ...message, personId: "p2" }, evening);
    data = recordSentMessage(data, { ...message, text: "second" }, nextDay);
    const mine = messagesForPerson(data, "p1");
    expect(mine.map((m) => m.text)).toEqual(["second", "first"]);
    expect(removeSentMessage(data, mine[0].id).sentMessages.map((m) => m.text)).toEqual(["first", "HBD Sam!"]);
    expect(removeSentMessage(data, "nope")).toBe(data);
  });
});
