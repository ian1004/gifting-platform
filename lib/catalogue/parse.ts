/*
  Turns the catalogue spreadsheet (CSV text) into checked Product objects.
  Every problem is reported with its row number and product ID, so it's quick to fix in the sheet.
*/
import { AGE_RANGES, RELATIONSHIPS } from "../types";
import { parseCsv } from "./csv";
import { INTEREST_TAGS, PRICE_BANDS, VIBES, type Product } from "./types";

/** The columns the spreadsheet must have, in any order. */
export const COLUMNS = [
  "id",
  "name",
  "image",
  "url",
  "priceBand",
  "interests",
  "ageRange",
  "vibe",
  "suitableFor",
  "placeholder",
] as const;

export type CatalogueResult = { products: Product[]; errors: string[] };

export function parseCatalogue(csvText: string): CatalogueResult {
  const [header, ...rows] = parseCsv(csvText);
  const errors: string[] = [];
  if (!header) return { products: [], errors: ["The spreadsheet is empty."] };

  const columns = header.map((h) => h.trim());
  const missing = COLUMNS.filter((c) => !columns.includes(c));
  if (missing.length > 0) {
    return { products: [], errors: [`Missing column(s): ${missing.join(", ")}. The first row must name every column.`] };
  }
  const at = (row: string[], column: (typeof COLUMNS)[number]) => (row[columns.indexOf(column)] ?? "").trim();

  const products: Product[] = [];
  const seenIds = new Set<string>();

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // +1 for the header, +1 because spreadsheets count from 1
    const id = at(row, "id");
    const where = `Row ${rowNumber}${id ? ` (${id})` : ""}`;
    const problem = (message: string) => errors.push(`${where}, ${message}`);

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) problem(`id: "${id}" must be lowercase letters, numbers and dashes, e.g. "pour-over-coffee-kit".`);
    else if (seenIds.has(id)) problem(`id: "${id}" is used more than once. Every product needs its own id.`);
    seenIds.add(id);

    const name = at(row, "name");
    if (!name) problem("name: missing.");

    const image = at(row, "image");
    if (!/^\/\S+$/.test(image) && !isHttpsUrl(image)) problem(`image: "${image}" must start with "/" (a file in public/) or "https://".`);

    const url = at(row, "url");
    if (!isHttpsUrl(url)) problem(`url: "${url}" must be a full address starting with "https://".`);

    const priceBand = at(row, "priceBand");
    if (!includes(PRICE_BANDS, priceBand)) problem(`priceBand: "${priceBand}" isn't allowed. Use ${PRICE_BANDS.join(", ")}.`);

    const interests = list(at(row, "interests"), INTEREST_TAGS, "interests", problem, { allowAll: false });
    const ageRange = list(at(row, "ageRange"), AGE_RANGES, "ageRange", problem, { allowAll: true });
    const vibe = list(at(row, "vibe"), VIBES, "vibe", problem, { allowAll: false });
    const suitableFor = list(at(row, "suitableFor"), RELATIONSHIPS, "suitableFor", problem, { allowAll: true });

    const placeholder = at(row, "placeholder").toLowerCase();
    if (placeholder !== "yes" && placeholder !== "no") problem(`placeholder: "${placeholder}" must be yes or no.`);

    // Alcohol must never be suggested for under-18s.
    if (interests.includes("drinks") && (ageRange.includes("child") || ageRange.includes("teen"))) {
      problem('ageRange: products tagged "drinks" can\'t include child or teen.');
    }

    products.push({
      id,
      name,
      image,
      url,
      priceBand: priceBand as Product["priceBand"],
      interests,
      ageRange,
      vibe,
      suitableFor,
      placeholder: placeholder === "yes",
    });
  });

  return errors.length > 0 ? { products: [], errors } : { products, errors };
}

function isHttpsUrl(text: string): boolean {
  try {
    return new URL(text).protocol === "https:";
  } catch {
    return false;
  }
}

function includes<T extends string>(allowed: readonly T[], value: string): value is T {
  return (allowed as readonly string[]).includes(value);
}

/** Reads a "a|b|c" cell, checks each value, and returns the valid ones. "all" means every allowed value. */
function list<T extends string>(
  cell: string,
  allowed: readonly T[],
  column: string,
  problem: (message: string) => void,
  { allowAll }: { allowAll: boolean },
): T[] {
  if (allowAll && cell.toLowerCase() === "all") return [...allowed];
  const values = cell
    .split("|")
    .map((v) => v.trim())
    .filter(Boolean);
  if (values.length === 0) {
    problem(`${column}: needs at least one value${allowAll ? ' (or "all")' : ""}.`);
    return [];
  }
  const bad = values.filter((v) => !includes(allowed, v));
  if (bad.length > 0) {
    problem(`${column}: ${bad.map((b) => `"${b}"`).join(", ")} isn't allowed. Use ${allowed.join(", ")}${allowAll ? ', or "all"' : ""}.`);
  }
  return [...new Set(values.filter((v): v is T => includes(allowed, v)))];
}
