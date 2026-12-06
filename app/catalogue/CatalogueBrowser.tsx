"use client";
import { useState } from "react";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { Select } from "@/components/ui/Select";
import { INTEREST_TAGS, PRICE_BANDS, PRICE_BAND_LABELS, VIBES, type Product } from "@/lib/catalogue/types";

/** All products with filters for price band, vibe and interest. */
export function CatalogueBrowser({ products }: { products: Product[] }) {
  const [band, setBand] = useState("");
  const [vibe, setVibe] = useState("");
  const [interest, setInterest] = useState("");

  const shown = products.filter(
    (p) =>
      (!band || p.priceBand === band) &&
      (!vibe || p.vibe.includes(vibe as Product["vibe"][number])) &&
      (!interest || p.interests.includes(interest as Product["interests"][number])),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Select label="Price" value={band} onChange={(e) => setBand(e.target.value)}>
          <option value="">Any price</option>
          {PRICE_BANDS.map((b) => (
            <option key={b} value={b}>
              {PRICE_BAND_LABELS[b]}
            </option>
          ))}
        </Select>
        <Select label="Vibe" value={vibe} onChange={(e) => setVibe(e.target.value)}>
          <option value="">Any vibe</option>
          {VIBES.map((v) => (
            <option key={v} value={v}>
              {v[0].toUpperCase() + v.slice(1)}
            </option>
          ))}
        </Select>
        <Select label="Interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
          <option value="">Any interest</option>
          {INTEREST_TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </div>

      <p role="status" className="text-small text-muted">
        Showing {shown.length} of {products.length}
      </p>

      {shown.length === 0 ? (
        <p className="text-muted">Nothing matches those filters.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
