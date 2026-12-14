/*
  Narrows the products down to the ones that match the quiz answers, best first, before the AI sees them.

  Doing this in code rather than asking the AI means the same answers always give the same list, and
  products that don't match can't be used to make up the numbers.
*/
import type { Product } from "../catalogue/types";
import { interestTagGroups, type QuizAnswers } from "./quiz";

export type Matches = {
  /** Fit the answers, best first. */
  best: Product[];
  /** Don't match the answers, but might suit something the user wrote in their own words. */
  others: Product[];
};

/**
 * A product matches if it covers at least one chosen interest. If interests were skipped, it must be
 * the chosen sort of gift. If both were skipped there's nothing to narrow by, so everything matches.
 * Matching more interests, and being the right sort of gift, moves a product up the list.
 */
export function matchProducts(products: Product[], answers: QuizAnswers): Matches {
  const groups = interestTagGroups(answers);
  const score = (p: Product) => {
    const interests = groups.filter((tags) => p.interests.some((t) => tags.includes(t))).length;
    const vibe = p.vibe.some((v) => answers.vibe.includes(v)) ? 1 : 0;
    const matches = groups.length > 0 ? interests > 0 : answers.vibe.length === 0 || vibe > 0;
    return { matches, points: interests * 2 + vibe };
  };

  const scored = products.map((product) => ({ product, ...score(product) }));
  return {
    // sort() keeps the spreadsheet's order for ties, so the result never shuffles.
    best: scored
      .filter((s) => s.matches)
      .sort((a, b) => b.points - a.points)
      .map((s) => s.product),
    others: scored.filter((s) => !s.matches).map((s) => s.product),
  };
}
