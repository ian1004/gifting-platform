"use client";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { formatDayMonth } from "@/lib/dates";
import { RELATIONSHIP_LABELS } from "@/lib/labels";
import { sortByName } from "@/lib/profile";
import { countdownText, daysBetween, nextYearly, toCalendarDate, type CalendarDate } from "@/lib/occasions";
import type { Person } from "@/lib/types";
import { useAppData } from "@/lib/useAppData";

/** "In 6 days", highlighted in gold when it's 10 days or fewer (time to buy a gift). */
function BirthdayCountdown({ person, today }: { person: Person; today: CalendarDate }) {
  const days = daysBetween(today, nextYearly(person.birthday, today));
  return <span className={days <= 10 ? "text-accent" : "text-muted/70"}>{countdownText(days)}</span>;
}

/** Everyone the user has added, A–Z. Each row opens that person's profile. */
export function PeopleList() {
  const data = useAppData();

  // Still loading from browser storage: keep the space so the page doesn't jump.
  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  if (data.people.length === 0) {
    return (
      <div className="flex flex-col items-start gap-5">
        <p className="text-muted">No one here yet. Add the people you buy gifts for.</p>
        <ButtonLink href="/people/new">Add someone</ButtonLink>
      </div>
    );
  }

  const people = sortByName(data.people);
  const today = toCalendarDate(new Date());

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-small text-muted">
          {people.length} {people.length === 1 ? "person" : "people"}
        </p>
        <ButtonLink href="/people/new" variant="secondary" className="px-4 py-2">
          + Add
        </ButtonLink>
      </div>

      <ul className="flex flex-col">
        {people.map((person) => (
          <li key={person.id} className="border-t border-line last:border-b">
            <Link
              href={`/people/${person.id}`}
              className="flex items-center justify-between gap-4 px-1 py-4 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-heading font-semibold">{person.name}</span>
                <span className="text-small text-muted">{RELATIONSHIP_LABELS[person.relationship]}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end font-mono text-small tabular-nums">
                <span className="text-muted">{formatDayMonth(person.birthday)}</span>
                <BirthdayCountdown person={person} today={today} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
