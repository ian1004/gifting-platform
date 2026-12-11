"use client";
/*
  The message writer screen (the Wish button). Like the gift finder, the "AI" step is done by hand for now:
    1. choose occasion, tone and (optionally) something to mention;
    2. copy the prompt into Claude;
    3. paste the reply; we show 3 options with the real first name filled in;
    4. pick one, edit it if you like, then send it on WhatsApp or copy it. That records it as sent,
       so it shows on their profile and next time's prompt asks Claude not to repeat it.
*/
import { useState } from "react";
import { PromptBox } from "@/components/ai/PromptBox";
import { StepHeading } from "@/components/ai/StepHeading";
import { PersonNotFound } from "@/components/person/PersonNotFound";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PillChoice } from "@/components/ui/PillChoice";
import { Textarea } from "@/components/ui/Textarea";
import { copyText } from "@/lib/clipboard";
import { checkMessages, type CheckedMessages } from "@/lib/messages/answer";
import { buildMessagePrompt, firstName, MAX_MENTION_LENGTH, TONE_LABELS, TONES, type Tone } from "@/lib/messages/prompt";
import { countdownText, toCalendarDate, upcomingForPerson } from "@/lib/occasions";
import { messagesForPerson, recordSentMessage } from "@/lib/sentMessages";
import type { AppData } from "@/lib/storage";
import type { Person } from "@/lib/types";
import { updateAppData, useAppData } from "@/lib/useAppData";

const TONE_OPTIONS = TONES.map((t) => ({ value: t, label: TONE_LABELS[t] }));

export function MessageWriter({ personId }: { personId: string }) {
  const data = useAppData();
  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const person = data.people.find((p) => p.id === personId);
  if (!person) return <PersonNotFound />;
  return <Writer key={person.id} person={person} data={data} />;
}

function Writer({ person, data }: { person: Person; data: AppData }) {
  const today = toCalendarDate(new Date());
  const upcoming = upcomingForPerson(person, data.lists, today);
  const pastMessages = messagesForPerson(data, person.id).map((m) => m.text);

  const [occasionKey, setOccasionKey] = useState(upcoming[0].key);
  const [tone, setTone] = useState<Tone>("heartfelt");
  const [mention, setMention] = useState("");
  const [reply, setReply] = useState("");
  const [answer, setAnswer] = useState<CheckedMessages | null>(null);
  const [chosen, setChosen] = useState(0);
  const [draft, setDraft] = useState("");
  // The exact text last recorded as sent, to show "Saved" until they edit it.
  const [sentText, setSentText] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  const occasion = upcoming.find((u) => u.key === occasionKey) ?? upcoming[0];
  const prompt = buildMessagePrompt(person, { occasion, tone, mention }, pastMessages);
  const message = draft.trim();

  // A new choice means a new prompt, so any reply pasted for the old one no longer applies.
  function choose(change: () => void) {
    change();
    setReply("");
    setAnswer(null);
    setDraft("");
    setSentText(null);
  }

  function showMessages() {
    const checked = checkMessages(reply, firstName(person));
    setAnswer(checked);
    if (checked.ok) pick(checked.messages, 0);
  }

  function pick(messages: string[], index: number) {
    setChosen(index);
    setDraft(messages[index]);
    setSentText(null);
    setCopyFailed(false);
  }

  function recordSent() {
    updateAppData((d) => recordSentMessage(d, { personId: person.id, occasion: occasion.occasion, tone, text: message }));
    setSentText(message);
  }

  async function copyMessage() {
    const ok = await copyText(message);
    setCopyFailed(!ok);
    if (ok) recordSent();
  }

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-title font-semibold tracking-tight break-words">A message for {person.name}</h1>
        <p className="text-muted">
          {occasion.label} · {countdownText(occasion.daysUntil)}
        </p>
      </header>

      <section className="flex flex-col gap-7" aria-labelledby="choose-heading">
        <StepHeading id="choose-heading" n={1}>
          Choose
        </StepHeading>
        {upcoming.length > 1 && (
          <PillChoice
            legend="Occasion"
            name="occasion"
            options={upcoming.map((u) => ({ value: u.key, label: u.label }))}
            value={occasionKey}
            onChange={(v) => choose(() => setOccasionKey(v))}
          />
        )}
        <PillChoice legend="Tone" name="tone" options={TONE_OPTIONS} value={tone} onChange={(v) => choose(() => setTone(v))} />
        <Input
          label="Anything to mention? (optional)"
          placeholder="e.g. congrats on the new job"
          maxLength={MAX_MENTION_LENGTH}
          value={mention}
          onChange={(e) => choose(() => setMention(e.target.value))}
        />
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="ask-heading">
        <StepHeading id="ask-heading" n={2}>
          Ask Claude
        </StepHeading>
        <p className="text-muted">
          Copy this and paste it into a new chat at claude.ai. Their name isn&apos;t included: Claude writes [NAME] and
          we put {firstName(person)} back in.
          {pastMessages.length > 0 && " It also lists your last messages to them, so Claude doesn't repeat itself."}
        </p>
        <PromptBox prompt={prompt} />
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="paste-heading">
        <StepHeading id="paste-heading" n={3}>
          Paste the reply
        </StepHeading>
        <Textarea
          label="Claude's reply"
          hint="Paste the whole answer."
          value={reply}
          onChange={(e) => {
            setReply(e.target.value);
            setAnswer(null);
          }}
          error={answer && !answer.ok ? answer.error : undefined}
        />
        <Button variant="secondary" className="self-start" disabled={reply.trim() === ""} onClick={showMessages}>
          Show messages
        </Button>
      </section>

      {answer?.ok && (
        <section className="flex flex-col gap-6" aria-labelledby="pick-heading" aria-live="polite">
          <StepHeading id="pick-heading" n={4}>
            Pick and send
          </StepHeading>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-small font-medium">Choose a message</legend>
            {answer.messages.map((text, i) => (
              <label
                key={i}
                className={
                  "cursor-pointer rounded-card border border-line bg-surface p-4 text-body transition-colors " +
                  "hover:border-muted has-checked:border-accent has-checked:bg-accent/10 " +
                  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                }
              >
                <input
                  type="radio"
                  name="message"
                  checked={chosen === i}
                  onChange={() => pick(answer.messages, i)}
                  className="sr-only"
                />
                {text}
              </label>
            ))}
          </fieldset>

          <Textarea
            label="Your message"
            hint="Change anything you like before sending."
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setSentText(null);
            }}
          />

          <div className="flex flex-wrap items-center gap-3">
            {/* Opens WhatsApp (app or web) with the message ready; they choose who to send it to.
                Not the shorter wa.me link: its redirect breaks some emojis. */}
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={recordSent}
              aria-disabled={message === ""}
              className={
                "inline-flex items-center justify-center rounded-full bg-accent px-5 py-3 font-semibold text-on-accent " +
                "hover:bg-accent/90 aria-disabled:pointer-events-none aria-disabled:opacity-50"
              }
            >
              Send on WhatsApp ↗
            </a>
            <Button variant="secondary" disabled={message === ""} onClick={copyMessage}>
              Copy
            </Button>
          </div>
          <p role="status" className="text-small text-muted">
            {copyFailed
              ? "Couldn't copy. Select the message above and copy it by hand."
              : sentText !== null && sentText === message
                ? "Saved to their messages, so Claude won't repeat it next time."
                : ""}
          </p>
        </section>
      )}
    </div>
  );
}
