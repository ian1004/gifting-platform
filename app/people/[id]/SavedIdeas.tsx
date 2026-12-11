"use client";
/* A person's saved gift ideas, newest first, each with a link to the product and Remove. */
import Link from "next/link";
import { productLink } from "@/lib/catalogue/links";
import { PRICE_BAND_LABELS, type Product } from "@/lib/catalogue/types";
import { ideasForPerson, removeIdea } from "@/lib/giftIdeas";
import type { AppData } from "@/lib/storage";
import type { Person } from "@/lib/types";
import { updateAppData } from "@/lib/useAppData";

export function SavedIdeas({ person, data, products }: { person: Person; data: AppData; products: Product[] }) {
  const ideas = ideasForPerson(data, person.id);
  const byId = new Map(products.map((p) => [p.id, p]));

  return (
    <section className="flex flex-col gap-4" aria-labelledby="ideas-heading">
      <h2 id="ideas-heading" className="font-mono text-small uppercase tracking-widest text-muted">
        Saved ideas
      </h2>
      {ideas.length === 0 ? (
        <p className="text-muted">
          None yet.{" "}
          <Link href={`/people/${person.id}/gift`} className="font-medium text-accent hover:underline">
            Find a gift
          </Link>{" "}
          and tap Save idea to keep it here.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
          {ideas.map((idea) => {
            // Only catalogue products can be shown. A product removed from the catalogue since it was saved
            // can't be, and we never show anything the catalogue doesn't contain.
            const product = idea.item.kind === "product" ? byId.get(idea.item.productId) : undefined;
            return (
              <li key={idea.id} className="flex items-center gap-4 p-4">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  {product ? (
                    <>
                      <a
                        href={productLink(product)}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="font-medium break-words hover:underline"
                      >
                        {product.name} ↗
                      </a>
                      <span className="text-small text-muted">{PRICE_BAND_LABELS[product.priceBand]}</span>
                    </>
                  ) : idea.item.kind === "custom" ? (
                    <span className="font-medium break-words">{idea.item.title}</span>
                  ) : (
                    <span className="text-muted">No longer available</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => updateAppData((d) => removeIdea(d, idea.id))}
                  className="cursor-pointer text-small text-muted hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
