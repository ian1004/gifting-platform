import type { Metadata } from "next";
import Link from "next/link";
import { ListsOverview } from "./ListsOverview";

export const metadata: Metadata = { title: "Lists" };

export default function ListsPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <Link href="/" className="self-start text-small text-muted hover:text-foreground">
          ← Home
        </Link>
        <h1 className="text-title font-semibold tracking-tight">Lists</h1>
        <p className="text-muted">
          Group people however you like. Tie a list to an occasion, like Christmas, to see everyone you need a gift
          for.
        </p>
      </header>
      <ListsOverview />
    </main>
  );
}
