"use client";
/* What's been bought for a person: most recent first, with the occasion and date, and Remove for mistakes. */
import { productLink } from "@/lib/catalogue/links";
import type { Product } from "@/lib/catalogue/types";
import { fromIsoDate, occasionRefLabel, recordsForPerson, removeRecord } from "@/lib/giftRecords";
import { formatCalendarDate } from "@/lib/occasions";
import type { AppData } from "@/lib/storage";
import type { Person } from "@/lib/types";
import { updateAppData } from "@/lib/useAppData";

export function GiftHistory({ person, data, products }: { person: Person; data: AppData; products: Product[] }) {
  const records = recordsForPerson(data, person.id);
  const byId = new Map(products.map((p) => [p.id, p]));

  return (
    <section className="flex flex-col gap-4" aria-labelledby="history-heading">
      <h2 id="history-heading" className="font-mono text-small uppercase tracking-widest text-muted">
        Gift history
      </h2>
      {records.length === 0 ? (
        <p className="text-muted">Nothing yet. Tap &ldquo;I bought this&rdquo; in the gift finder to keep track here.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
          {records.map((record) => {
            const product = record.item.kind === "product" ? byId.get(record.item.productId) : undefined;
            const when = `${occasionRefLabel(record.occasion, person)} · ${formatCalendarDate(fromIsoDate(record.boughtOn), { withYear: true })}`;
            return (
              <li key={record.id} className="flex items-center gap-4 p-4">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  {product ? (
                    <a
                      href={productLink(product)}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="font-medium break-words hover:underline"
                    >
                      {product.name} ↗
                    </a>
                  ) : record.item.kind === "custom" ? (
                    <span className="font-medium break-words">{record.item.title}</span>
                  ) : (
                    // Product since removed from the catalogue: we never show what the catalogue doesn't contain.
                    <span className="text-muted">A product no longer in our catalogue</span>
                  )}
                  <span className="text-small text-muted">{when}</span>
                </div>
                <button
                  type="button"
                  onClick={() => updateAppData((d) => removeRecord(d, record.id))}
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
