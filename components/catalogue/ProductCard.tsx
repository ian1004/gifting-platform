import Image from "next/image";
import { productLink } from "@/lib/catalogue/links";
import { PRICE_BAND_LABELS, type Product } from "@/lib/catalogue/types";

/** One product: image, name, price band and vibes, with a link to buy. Reused by the gift finder. */
export function ProductCard({ product, children }: { product: Product; children?: React.ReactNode }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
      <div className="relative aspect-[4/3] w-full bg-surface-raised">
        {/* unoptimized: our placeholder is an SVG, which Next.js doesn't resize. */}
        <Image src={product.image} alt="" fill unoptimized className="object-cover" />
        {product.placeholder && (
          <span className="absolute top-3 left-3 rounded-full bg-background/80 px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-muted">
            Placeholder
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-heading font-semibold leading-snug">{product.name}</h3>
        <p className="text-small text-muted">
          {PRICE_BAND_LABELS[product.priceBand]} · {product.vibe.join(", ")}
        </p>
        <p className="text-small text-muted/80">{product.interests.join(" · ")}</p>
        {children}
        <a
          href={productLink(product)}
          target="_blank"
          // "sponsored" tells search engines it's a shopping link; noopener keeps the other site from controlling this tab.
          rel="noopener noreferrer sponsored"
          className="mt-auto self-start pt-2 text-small font-medium text-accent hover:underline"
        >
          View product ↗
        </a>
      </div>
    </article>
  );
}
