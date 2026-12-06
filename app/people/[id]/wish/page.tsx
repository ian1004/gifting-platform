import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ComingSoon } from "@/components/person/ComingSoon";

export const metadata: Metadata = { title: "Wish" };

export default function WishPage({ params }: PageProps<"/people/[id]/wish">) {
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

async function ForPerson({ params }: { params: PageProps<"/people/[id]/wish">["params"] }) {
  const { id } = await params;
  return <ComingSoon personId={id} kind="wish" />;
}
