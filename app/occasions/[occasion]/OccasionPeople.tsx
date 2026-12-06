"use client";
import Link from "next/link";
import { summariseOccasion } from "@/components/lists/occasionSummary";
import { ButtonLink } from "@/components/ui/Button";
import { ORDER_SOON_DAYS, peopleForOccasion } from "@/lib/home";
import { RELATIONSHIP_LABELS } from "@/lib/labels";
import { toCalendarDate } from "@/lib/occasions";
import { CALENDAR_OCCASIONS, type CalendarOccasion } from "@/lib/types";
import { useAppData } from "@/lib/useAppData";

/** Everyone to buy for at a shared occasion, each with their own Wish and Gift. */
export function OccasionPeople({ occasion }: { occasion: string }) {
  const data = useAppData();

  // The web address could say anything, so check it's an occasion we know.
  if (!CALENDAR_OCCASIONS.includes(occasion as CalendarOccasion)) {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="text-title font-semibold tracking-tight">Not found</h1>
        <p className="text-muted">We don&apos;t know that occasion.</p>
        <ButtonLink href="/">Go home</ButtonLink>
      </div>
    );
  }
  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const summary = summariseOccasion(occasion as CalendarOccasion, toCalendarDate(new Date()));
  const people = peopleForOccasion(data, occasion as CalendarOccasion);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-title font-semibold tracking-tight">{summary.label}</h1>
        <p className="text-muted">
          {summary.dateText ? (
            <>
              {summary.dateText} ·{" "}
              <span className={summary.daysUntil !== null && summary.daysUntil <= ORDER_SOON_DAYS ? "text-accent" : ""}>
                {summary.countdown}
              </span>
            </>
          ) : (
            "Date not known yet"
          )}
          {" · "}
          {people.length} {people.length === 1 ? "person" : "people"}
        </p>
        {summary.approximate && <p className="text-small text-muted">Expected date, may move by a day.</p>}
      </header>

      {people.length === 0 ? (
        <div className="flex flex-col items-start gap-4">
          <p className="text-muted">No one is in a list for {summary.label} yet.</p>
          <ButtonLink href="/lists">Go to lists</ButtonLink>
        </div>
      ) : (
        <ul className="flex flex-col">
          {people.map((person) => (
            <li key={person.id} className="flex items-center gap-3 border-t border-line py-3.5 last:border-b">
              <Link href={`/people/${person.id}`} className="flex min-w-0 flex-1 flex-col hover:underline">
                <span className="truncate font-semibold">{person.name}</span>
                <span className="text-small text-muted">{RELATIONSHIP_LABELS[person.relationship]}</span>
              </Link>
              <ButtonLink href={`/people/${person.id}/wish`} variant="secondary" className="px-4 py-2">
                Wish
              </ButtonLink>
              <ButtonLink href={`/people/${person.id}/gift`} className="px-4 py-2">
                Gift
              </ButtonLink>
            </li>
          ))}
        </ul>
      )}

      <Link href="/lists" className="self-start text-small text-muted hover:text-foreground hover:underline">
        Change who&apos;s included in Lists →
      </Link>
    </div>
  );
}
