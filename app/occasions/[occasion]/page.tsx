import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OccasionPeople } from "./OccasionPeople";

export const metadata: Metadata = { title: "Occasion" };

// e.g. /occasions/christmas: everyone you need a gift for at Christmas.
export default function OccasionPage({ params }: PageProps<"/occasions/[occasion]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-10">
      <Link href="/" className="self-start text-small text-muted hover:text-foreground">
        ← Home
      </Link>
      <Suspense fallback={<div className="min-h-40" aria-busy="true" />}>
        <ForOccasion params={params} />
      </Suspense>
    </main>
  );
}

async function ForOccasion({ params }: { params: PageProps<"/occasions/[occasion]">["params"] }) {
  const { occasion } = await params;
  return <OccasionPeople occasion={occasion} />;
}
