import type { Metadata } from "next";
import Link from "next/link";
import { PeopleList } from "./PeopleList";

export const metadata: Metadata = { title: "Everyone" };

export default function PeoplePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <Link href="/" className="self-start text-small text-muted hover:text-foreground">
          ← Home
        </Link>
        <h1 className="text-title font-semibold tracking-tight">Everyone</h1>
      </header>
      <PeopleList />
    </main>
  );
}
