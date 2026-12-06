import type { Metadata } from "next";
import Link from "next/link";
import { QuickAddForm } from "./QuickAddForm";

export const metadata: Metadata = { title: "Add someone" };

export default function NewPersonPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <Link href="/" className="self-start text-small text-muted hover:text-foreground">
          ← Back
        </Link>
        <h1 className="text-title font-semibold tracking-tight">Add someone</h1>
        <p className="text-muted">Just the basics. You can add interests and notes later.</p>
      </header>
      <QuickAddForm />
    </main>
  );
}
