"use client";
/*
  The home screen: who's next (big countdown, Wish and Gift), then what's coming up after.
*/
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ORDER_SOON_DAYS, upcomingAll, type HomeItem } from "@/lib/home";
import { countdownText, formatCalendarDate, ordinal, toCalendarDate } from "@/lib/occasions";
import type { Person } from "@/lib/types";
import { useAppData } from "@/lib/useAppData";

/** How many entries to show under "Coming up". */
const COMING_UP_COUNT = 6;

export function HomeScreen() {
  const data = useAppData();
  // Only read "now" in the browser, once data has loaded. On the server data is null, and a date
  // baked into the page when it's built would be wrong by the time anyone opens it.
  const now = data === null ? null : new Date();

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-4 py-8">
      <nav className="flex items-center justify-between gap-4" aria-label="Main">
        <span className="min-h-[1.4em] text-small text-muted">
          {now?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        </span>
        <span className="flex gap-5 text-small font-medium">
          <Link href="/people" className="text-muted hover:text-foreground">
            People
          </Link>
          <Link href="/lists" className="text-muted hover:text-foreground">
            Lists
          </Link>
        </span>
      </nav>

      {data === null || now === null ? (
        <div className="min-h-80" aria-busy="true" />
      ) : data.people.length === 0 ? (
        <Welcome />
      ) : (
        <Upcoming items={upcomingAll(data, toCalendarDate(now))} people={data.people} />
      )}
    </main>
  );
}

function Welcome() {
  return (
    <Card className="flex flex-col items-start gap-4 py-8">
      <p className="font-mono text-small uppercase tracking-widest text-muted">Welcome</p>
      <h1 className="text-title font-semibold tracking-tight">Never miss a birthday again.</h1>
      <p className="text-muted">
        Add the people you buy for. You&apos;ll see who&apos;s next, get help choosing a gift, and have a message
        ready on the day.
      </p>
      <ButtonLink href="/people/new" className="mt-2">
        Add your first person
      </ButtonLink>
    </Card>
  );
}

function Upcoming({ items, people }: { items: HomeItem[]; people: Person[] }) {
  const [next, ...rest] = items;
  const names = new Map(people.map((p) => [p.id, p.name]));

  return (
    <>
      <Hero item={next} names={names} />

      {rest.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="coming-up-heading">
          <h2 id="coming-up-heading" className="font-mono text-small uppercase tracking-widest text-muted">
            Coming up
          </h2>
          <ul className="flex flex-col">
            {rest.slice(0, COMING_UP_COUNT).map((item) => (
              <li key={item.key} className="border-t border-line last:border-b">
                <Link
                  href={item.kind === "person" ? `/people/${item.personId}` : `/occasions/${item.occasion}`}
                  className="flex items-center justify-between gap-4 px-1 py-3.5 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-semibold">{item.title}</span>
                    <span className="truncate text-small text-muted">{subtitle(item)}</span>
                  </span>
                  <span
                    className={`shrink-0 font-mono text-small tabular-nums ${item.daysUntil <= ORDER_SOON_DAYS ? "text-accent" : "text-muted"}`}
                  >
                    {countdownText(item.daysUntil)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/people/new" className="self-center text-small font-medium text-accent hover:underline">
        + Add someone
      </Link>
    </>
  );
}

/** The big "who's next" card. */
function Hero({ item, names }: { item: HomeItem; names: Map<string, string> }) {
  const isPerson = item.kind === "person";
  const orderSoon = item.daysUntil > 0 && item.daysUntil <= ORDER_SOON_DAYS;

  return (
    <section className="flex flex-col gap-4" aria-label={isPerson ? "Who's next" : "What's next"}>
      <Card className="relative overflow-hidden">
        <p className="font-mono text-small uppercase tracking-widest text-muted">
          {isPerson ? "Who's next" : "What's next"}
        </p>

        <p className="mt-3 text-countdown font-semibold text-accent tabular-nums">
          {item.daysUntil === 0 ? (
            "Today"
          ) : item.daysUntil === 1 ? (
            "Tomorrow"
          ) : (
            <>
              {item.daysUntil}
              <span className="ml-2 text-body font-medium tracking-normal text-muted">days</span>
            </>
          )}
        </p>

        <h1 className="mt-4 text-title font-semibold tracking-tight break-words">{item.title}</h1>
        <p className="text-muted">{subtitle(item)}</p>

        {!isPerson && (
          <p className="mt-3 text-small text-muted">{joinNames(item.personIds.map((id) => names.get(id) ?? ""))}</p>
        )}

        {orderSoon && (
          <p className="mt-4 text-small text-accent">Order a gift soon so it arrives in time.</p>
        )}
      </Card>

      {isPerson ? (
        <div className="grid grid-cols-2 gap-3">
          <ButtonLink href={`/people/${item.personId}/wish`} variant="secondary">
            Wish
          </ButtonLink>
          <ButtonLink href={`/people/${item.personId}/gift`}>Gift</ButtonLink>
        </div>
      ) : (
        // A shared occasion is for several people, so this leads to the list of who to buy for,
        // where each person has their own Wish and Gift.
        <ButtonLink href={`/occasions/${item.occasion}`}>
          Gifts for {item.personIds.length} {item.personIds.length === 1 ? "person" : "people"}
        </ButtonLink>
      )}
    </section>
  );
}

/** The grey line under a name, e.g. "Birthday · Sat 12 Dec · turns 30" or "Fri 25 Dec · 3 people". */
function subtitle(item: HomeItem): string {
  const date = formatCalendarDate(item.date, { withYear: item.daysUntil > 300 });
  if (item.kind === "group") {
    const count = `${item.personIds.length} ${item.personIds.length === 1 ? "person" : "people"}`;
    return [date, count, item.approximate ? "expected date" : null].filter(Boolean).join(" · ");
  }
  const extra =
    item.turning !== undefined
      ? `turns ${item.turning}`
      : item.years !== undefined
        ? `${ordinal(item.years)} anniversary`
        : null;
  return [item.occasionLabel, date, extra].filter(Boolean).join(" · ");
}

/** ["Mum", "Priya", "Tom", "Sam", "Ben"] → "Mum, Priya, Tom and 2 more". */
function joinNames(names: string[]): string {
  const sorted = [...names].sort((a, b) => a.localeCompare(b, "en-GB", { sensitivity: "base" }));
  if (sorted.length <= 1) return sorted.join("");
  if (sorted.length <= 3) return `${sorted.slice(0, -1).join(", ")} and ${sorted.at(-1)}`;
  return `${sorted.slice(0, 3).join(", ")} and ${sorted.length - 3} more`;
}
