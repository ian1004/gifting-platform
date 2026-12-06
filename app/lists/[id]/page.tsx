import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListDetail } from "./ListDetail";

export const metadata: Metadata = { title: "List" };

// Same pattern as /people/[id]: the ID comes from the web address and is read inside <Suspense>.
export default function ListPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 py-10">
      <Link href="/lists" className="self-start text-small text-muted hover:text-foreground">
        ← Lists
      </Link>
      <Suspense fallback={<div className="min-h-40" aria-busy="true" />}>
        <ListForId params={params} />
      </Suspense>
    </main>
  );
}

async function ListForId({ params }: { params: PageProps<"/lists/[id]">["params"] }) {
  const { id } = await params;
  return <ListDetail id={id} />;
}
