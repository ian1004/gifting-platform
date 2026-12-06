"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { OccasionSelect } from "@/components/lists/OccasionSelect";
import { summariseOccasion } from "@/components/lists/occasionSummary";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MAX_LIST_NAME_LENGTH, addList, createList, remainingSuggestions, sortLists, validateListName } from "@/lib/lists";
import { toCalendarDate } from "@/lib/occasions";
import type { CalendarOccasion } from "@/lib/types";
import { updateAppData, useAppData } from "@/lib/useAppData";

export function ListsOverview() {
  const data = useAppData();
  const router = useRouter();
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState<CalendarOccasion | "">("");
  const [error, setError] = useState<string>();

  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const today = toCalendarDate(new Date());
  const lists = sortLists(data.lists);
  const suggestions = remainingSuggestions(data.lists);

  // Creates the list and opens it, so the next thing the user does is pick who's in it.
  function create(listName: string, listOccasion?: CalendarOccasion) {
    const list = createList(listName, listOccasion);
    updateAppData((d) => addList(d, list));
    router.push(`/lists/${list.id}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateListName(name, data!.lists);
    if (problem) {
      setError(problem);
      return;
    }
    create(name, occasion || undefined);
  }

  return (
    <div className="flex flex-col gap-10">
      {lists.length > 0 && (
        <ul className="flex flex-col">
          {lists.map((list) => {
            const summary = list.occasion ? summariseOccasion(list.occasion, today) : null;
            const count = list.personIds.length;
            return (
              <li key={list.id} className="border-t border-line last:border-b">
                <Link
                  href={`/lists/${list.id}`}
                  className="flex items-center justify-between gap-4 px-1 py-4 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-heading font-semibold">{list.name}</span>
                    <span className="text-small text-muted">
                      {count} {count === 1 ? "person" : "people"}
                      {/* Skip the occasion name when the list is already called that, e.g. "Diwali". */}
                      {summary && summary.label.toLowerCase() !== list.name.toLowerCase() && ` · ${summary.label}`}
                    </span>
                  </span>
                  {summary && (
                    <span
                      className={`shrink-0 font-mono text-small tabular-nums ${
                        summary.daysUntil !== null && summary.daysUntil <= 10 ? "text-accent" : "text-muted"
                      }`}
                    >
                      {summary.countdown ?? "Date not known yet"}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <section className="flex flex-col gap-5" aria-labelledby="new-list-heading">
        <h2 id="new-list-heading" className="font-mono text-small uppercase tracking-widest text-muted">
          New list
        </h2>

        {suggestions.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-small text-muted">One tap to create:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => create(s.name, s.occasion)}
                  className="cursor-pointer rounded-full border border-line px-4 py-2 text-body transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
                >
                  + {s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <Input
            label={suggestions.length > 0 ? "Or make your own" : "Name"}
            placeholder="e.g. Book club"
            maxLength={MAX_LIST_NAME_LENGTH}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(undefined);
            }}
            error={error}
          />
          <OccasionSelect value={occasion} onChange={setOccasion} />
          <Button type="submit" className="self-start">
            Create list
          </Button>
        </form>
      </section>
    </div>
  );
}
