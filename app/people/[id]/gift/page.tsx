import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCatalogue } from "@/lib/catalogue/catalogue";
import { GiftFinder } from "./GiftFinder";

export const metadata: Metadata = { title: "Gift" };

export default function GiftPage({ params }: PageProps<"/people/[id]/gift">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-10">
      <Link href="/" className="self-start text-small text-muted hover:text-foreground">
        ← Home
      </Link>
      <Suspense fallback={<div className="min-h-40" aria-busy="true" />}>
        <ForPerson params={params} />
      </Suspense>
    </main>
  );
}

// Runs on the server, so it can read the catalogue from disk and hand it to the screen.
async function ForPerson({ params }: { params: PageProps<"/people/[id]/gift">["params"] }) {
  const { id } = await params;
  return <GiftFinder personId={id} products={getCatalogue()} />;
}
