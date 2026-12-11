import { describe, expect, it } from "vitest";
import type { Upcoming } from "../occasions";
import type { Person } from "../types";
import { checkMessages, fillName, MAX_MESSAGE_LENGTH } from "./answer";
import { buildMessagePrompt, firstName, hideName, occasionDescription } from "./prompt";

const person: Person = {
  id: "p1",
  name: "Priya Sharma",
  relationship: "sibling",
  birthday: { day: 3, month: 4, year: 1996 },
  interests: ["climbing"],
  notes: "Priya just started a new job",
  occasions: [],
};

const birthday: Upcoming = {
  key: "birthday",
  personId: "p1",
  occasion: { kind: "birthday" },
  label: "Birthday",
  date: { year: 2027, month: 4, day: 3 },
  daysUntil: 113,
  turning: 31,
};

describe("prompt helpers", () => {
  it("describes the occasion with any milestone", () => {
    expect(occasionDescription(birthday)).toBe("Birthday (turning 31)");
    expect(occasionDescription({ ...birthday, turning: undefined, label: "Anniversary", years: 10 })).toBe(
      "Anniversary (10th)",
    );
    expect(occasionDescription({ ...birthday, turning: undefined, label: "Christmas" })).toBe("Christmas");
  });

  it("finds the first name and hides it as whole words only", () => {
    expect(firstName(person)).toBe("Priya");
    expect(hideName("Happy birthday PRIYA! priya's day. Priyanka too", "Priya")).toBe(
      "Happy birthday [NAME]! [NAME]'s day. Priyanka too",
    );
    expect(hideName("Hi Zoë", "Zoë")).toBe("Hi [NAME]");
  });
});

describe("buildMessagePrompt", () => {
  const prompt = buildMessagePrompt(person, { occasion: birthday, tone: "funny", mention: "  the new job " }, [
    "Happy birthday Priya, you legend!",
    "older 1",
    "older 2",
    "oldest: not included",
  ]);

  it("describes them, the occasion, tone and mention, without their name", () => {
    expect(prompt).toContain("Relationship to me: Sibling");
    expect(prompt).toContain("Interests: climbing");
    expect(prompt).toContain("Notes: [NAME] just started a new job");
    expect(prompt).toContain("The occasion: Birthday (turning 31)");
    expect(prompt).toContain("Tone: funny.");
    expect(prompt).toContain("Please mention: the new job");
    expect(prompt).not.toContain("Priya");
    expect(prompt).not.toContain("Sharma");
  });

  it("includes the 3 most recent past messages, names hidden", () => {
    expect(prompt).toContain('- "Happy birthday [NAME], you legend!"');
    expect(prompt).toContain('- "older 2"');
    expect(prompt).not.toContain("oldest");
  });

  it("leaves out the mention and past messages when there are none", () => {
    const plain = buildMessagePrompt(person, { occasion: birthday, tone: "short", mention: " " }, []);
    expect(plain).not.toContain("Please mention");
    expect(plain).not.toContain("sent them before");
  });
});

describe("checkMessages", () => {
  it("reads messages from chat text and fills in the name", () => {
    const reply = 'Here you go!\n```json\n{"messages":["Happy birthday [NAME]!","Have a great one, [name] 🎉","Cheers {NAME}"]}\n```';
    expect(checkMessages(reply, "Priya")).toEqual({
      ok: true,
      messages: ["Happy birthday Priya!", "Have a great one, Priya 🎉", "Cheers Priya"],
    });
  });

  it("accepts a bare list or {text} items, skips empty and repeated ones, keeps at most 3", () => {
    const reply = JSON.stringify(["a", "", { text: "b" }, "a", 42, "c", "d"]);
    expect(checkMessages(reply, "P")).toEqual({ ok: true, messages: ["a", "b", "c"] });
  });

  it("tidies spacing and cuts very long messages", () => {
    const answer = checkMessages(JSON.stringify({ messages: ["  two\n\nlines ", "x".repeat(1000)] }), "P");
    expect(answer.ok && answer.messages[0]).toBe("two lines");
    expect(answer.ok && answer.messages[1].length).toBe(MAX_MESSAGE_LENGTH);
  });

  it("explains when the reply can't be used", () => {
    expect(checkMessages("Sorry, I can't.", "P").ok).toBe(false);
    expect(checkMessages('{"picks":[]}', "P").ok).toBe(false);
    expect(checkMessages('{"messages":["", "  "]}', "P").ok).toBe(false);
  });

  it("fillName leaves other brackets alone", () => {
    expect(fillName("[NAME] [date] <3", "Sam")).toBe("Sam [date] <3");
  });
});
