import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCatalogue } from "@/lib/catalogue/catalogue";
import { PersonProfile } from "./PersonProfile";

export const metadata: Metadata = { title: "Profile" };

/*
  The [id] folder name makes this a "dynamic route": /people/abc-123 shows the person whose ID
  is abc-123. Next.js hands us the ID through `params`, which arrives as a Promise (a value that
  will be ready shortly). With this project's caching setup, reading it must happen inside
  <Suspense>, which shows the fallback until it's ready.
*/
export default function PersonPage({ params }: PageProps<"/people/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-10">
      <Link href="/people" className="self-start text-small text-muted hover:text-foreground">
        ← Everyone
      </Link>
      <Suspense fallback={<div className="min-h-40" aria-busy="true" />}>
        <ProfileForId params={params} />
      </Suspense>
    </main>
  );
}

async function ProfileForId({ params }: { params: PageProps<"/people/[id]">["params"] }) {
  const { id } = await params;
  // The catalogue is read here, on the server, so saved ideas can show product names and links.
  return <PersonProfile id={id} products={getCatalogue()} />;
}
