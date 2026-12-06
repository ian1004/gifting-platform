"use client";
/* The lists a person is in, as pills they can tick on and off. Saves straight away. */
import Link from "next/link";
import { setMembership, sortLists } from "@/lib/lists";
import type { PeopleList, Person } from "@/lib/types";
import { updateAppData } from "@/lib/useAppData";

export function PersonLists({ person, lists }: { person: Person; lists: PeopleList[] }) {
  return (
    <section className="flex flex-col gap-4" aria-labelledby="lists-heading">
      <h2 id="lists-heading" className="font-mono text-small uppercase tracking-widest text-muted">
        Lists
      </h2>
      {lists.length === 0 ? (
        <p className="text-muted">
          No lists yet.{" "}
          <Link href="/lists" className="font-medium text-accent hover:underline">
            Create one
          </Link>{" "}
          to group people, e.g. Family or Christmas.
        </p>
      ) : (
        <>
          <fieldset>
            <legend className="sr-only">Lists {person.name} is in</legend>
            <div className="flex flex-wrap gap-2">
              {sortLists(lists).map((list) => (
                // Checkboxes (hidden) inside pills: several can be ticked at once.
                <label
                  key={list.id}
                  className={
                    "cursor-pointer rounded-full border border-line px-4 py-2 text-body transition-colors " +
                    "hover:border-muted has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent " +
                    "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                  }
                >
                  <input
                    type="checkbox"
                    checked={list.personIds.includes(person.id)}
                    onChange={(e) => updateAppData((d) => setMembership(d, list.id, person.id, e.target.checked))}
                    className="sr-only"
                  />
                  {list.name}
                </label>
              ))}
            </div>
          </fieldset>
          <Link href="/lists" className="self-start text-small text-muted hover:text-foreground hover:underline">
            Manage lists →
          </Link>
        </>
      )}
    </section>
  );
}
