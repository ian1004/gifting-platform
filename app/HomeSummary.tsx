"use client";
// Temporary home content until the real home screen ("who's next", Wish / Gift) in step 9.
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { useAppData } from "@/lib/useAppData";

export function HomeSummary() {
  const data = useAppData();
  const count = data?.people.length ?? 0;
  const listCount = data?.lists.length ?? 0;

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="min-h-[1.5em] text-muted">
        {data === null ? (
          ""
        ) : count === 0 ? (
          "Start by adding the people you buy for."
        ) : (
          <Link href="/people" className="hover:text-foreground hover:underline">
            {count} {count === 1 ? "person" : "people"} saved. See everyone →
          </Link>
        )}
      </p>
      <ButtonLink href="/people/new">Add someone</ButtonLink>
      {data !== null && (
        <Link href="/lists" className="text-small text-muted hover:text-foreground hover:underline">
          {listCount === 0 ? "Lists" : `${listCount} ${listCount === 1 ? "list" : "lists"}`} →
        </Link>
      )}
    </div>
  );
}
