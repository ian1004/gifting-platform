/*
  Product links. Every "buy" link in the app must go through productLink(), so the affiliate
  tag is added in exactly one place, and only when it's switched on.

  Reminder (from CLAUDE.md): emails never contain Amazon links. They link to our app instead.
*/
import { config } from "../config";
import type { Product } from "./types";

type AffiliateSettings = { enabled: boolean; amazonTag: string };

function isAmazon(url: URL): boolean {
  return /(^|\.)amazon\.(co\.uk|com)$/.test(url.hostname);
}

export function productLink(product: Pick<Product, "url">, affiliate: AffiliateSettings = config.affiliate): string {
  const url = new URL(product.url);
  if (affiliate.enabled && affiliate.amazonTag && isAmazon(url)) {
    url.searchParams.set("tag", affiliate.amazonTag);
  }
  return url.toString();
}
