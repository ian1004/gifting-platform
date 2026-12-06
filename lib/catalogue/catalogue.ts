/*
  Loads the catalogue from catalogue/products.csv. SERVER ONLY: it reads a file from disk,
  which browsers can't do. Pages load products here and pass them to screens as props.

  If the spreadsheet has any mistakes, this throws with a list of them, so the build (and the
  tests) stop with a clear message instead of showing broken products.
*/
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseCatalogue } from "./parse";
import type { Product } from "./types";

export const CATALOGUE_PATH = join(process.cwd(), "catalogue", "products.csv");

let cached: Product[] | null = null;

export function getCatalogue(): Product[] {
  if (cached) return cached;
  const { products, errors } = parseCatalogue(readFileSync(CATALOGUE_PATH, "utf8"));
  if (errors.length > 0) {
    throw new Error(`catalogue/products.csv has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  }
  cached = products;
  return products;
}

/** The product with this ID, or undefined. */
export function getProduct(id: string): Product | undefined {
  return getCatalogue().find((p) => p.id === id);
}

/**
 * Is this a real catalogue ID? The gift finder's AI returns IDs, and anything that fails this
 * check must be dropped. Never show a product, price or link the catalogue doesn't contain.
 */
export function isCatalogueProduct(id: string): boolean {
  return getProduct(id) !== undefined;
}
