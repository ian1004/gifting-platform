"use client";
/* Messages sent to a person from the message writer, newest first, with Remove. */
import Link from "next/link";
import { occasionRefLabel } from "@/lib/giftRecords";
import { TONE_LABELS } from "@/lib/messages/prompt";
import { formatCalendarDate, toCalendarDate } from "@/lib/occasions";
import { messagesForPerson, removeSentMessage } from "@/lib/sentMessages";
import type { AppData } from "@/lib/storage";
import type { Person } from "@/lib/types";
import { updateAppData } from "@/lib/useAppData";

export function MessagesSent({ person, data }: { person: Person; data: AppData }) {
  const messages = messagesForPerson(data, person.id);

  return (
    <section className="flex flex-col gap-4" aria-labelledby="messages-heading">
      <h2 id="messages-heading" className="font-mono text-small uppercase tracking-widest text-muted">
        Messages sent
      </h2>
      {messages.length === 0 ? (
        <p className="text-muted">
          None yet.{" "}
          <Link href={`/people/${person.id}/wish`} className="font-medium text-accent hover:underline">
            Write one
          </Link>{" "}
          and it&apos;ll be kept here, so next time&apos;s isn&apos;t the same.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
          {messages.map((message) => (
            <li key={message.id} className="flex items-start gap-4 p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="break-words whitespace-pre-line">{message.text}</p>
                <span className="text-small text-muted">
                  {occasionRefLabel(message.occasion, person)} ·{" "}
                  {formatCalendarDate(toCalendarDate(new Date(message.sentAt)), { withYear: true })} ·{" "}
                  {TONE_LABELS[message.tone]}
                </span>
              </div>
              <button
                type="button"
                onClick={() => updateAppData((d) => removeSentMessage(d, message.id))}
                className="cursor-pointer text-small text-muted hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-accent"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
