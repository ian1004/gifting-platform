// TEMPORARY page for reviewing the product catalogue. Delete before launch (like /styleguide).
import type { Metadata } from "next";
import Link from "next/link";
import { getCatalogue } from "@/lib/catalogue/catalogue";
import { CatalogueBrowser } from "./CatalogueBrowser";

export const metadata: Metadata = { title: "Catalogue" };

// This is a Server Component (no "use client"), so it can read catalogue/products.csv from disk.
// It hands the products to the browser part as a normal prop.
export default function CataloguePage() {
  const products = getCatalogue();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <Link href="/" className="self-start text-small text-muted hover:text-foreground">
          ← Home
        </Link>
        <p className="font-mono text-small uppercase tracking-widest text-muted">Temporary · for reviewing</p>
        <h1 className="text-title font-semibold tracking-tight">Catalogue</h1>
        <p className="max-w-prose text-muted">
          Every product the gift finder can recommend, from <code className="font-mono">catalogue/products.csv</code>.
        </p>
      </header>
      <CatalogueBrowser products={products} />
    </main>
  );
}
