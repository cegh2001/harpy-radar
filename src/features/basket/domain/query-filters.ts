import { z } from "zod";
import {
  normalizeText,
  tokenizeNormalized,
} from "@/features/catalog/domain/unit-normalizer";

export const regionFilterSchema = z
  .enum(["all", "la-guaira", "caracas"])
  .default("all")
  .describe(
    "Geographic region filter. Use 'la-guaira' for La Guaira/Vargas/Maiquetía, 'caracas' for Caracas/Distrito Capital, or 'all' when unspecified."
  );

export const tierFilterSchema = z
  .enum(["all", "basic", "standard", "premium_imported"])
  .default("all")
  .describe(
    "Product tier filter: 'basic' (economy/local budget), 'standard' (mainstream national), 'premium_imported' (imported/gourmet), or 'all' (includes untagged SKUs)."
  );

export const categoryFilterSchema = z
  .enum([
    "all",
    "grains_flours",
    "legumes",
    "oils_fats",
    "dairy_eggs",
    "proteins",
    "pantry",
    "personal_care",
    "household_cleaning",
  ])
  .default("all")
  .describe("Canonical basket category filter.");

export type RegionFilter = z.infer<typeof regionFilterSchema>;
export type TierFilter = z.infer<typeof tierFilterSchema>;
export type CategoryFilter = z.infer<typeof categoryFilterSchema>;

export interface CatalogSuggestionSource {
  slug: string;
  name: string;
  searchTerms: readonly string[];
}

export interface ProductSuggestion {
  slug: string;
  name: string;
  score: number;
}

/**
 * Translates closed region enum values to database/substring search terms.
 */
export function resolveRegionSearchTerm(region: RegionFilter): string {
  if (region === "la-guaira") return "la guaira";
  if (region === "caracas") return "caracas";
  return "all";
}

/**
 * Normalizes human/API query values (e.g. "La Guaira", "la_guaira") into canonical
 * region slugs before strict Zod enum validation. Unknown cities stay unmapped so
 * schema validation rejects them explicitly.
 */
export function normalizeRegionParam(
  raw: string | null | undefined
): string {
  const trimmed = (raw ?? "").trim().toLowerCase();
  if (!trimmed) return "all";
  const slugged = trimmed.replace(/[\s_]+/g, "-");
  if (slugged === "la-guaira" || slugged === "caracas" || slugged === "all") {
    return slugged;
  }
  return trimmed;
}

function scoreCatalogMatch(
  normalizedQuery: string,
  queryTokens: readonly string[],
  item: CatalogSuggestionSource
): number {
  const normalizedSlug = normalizeText(item.slug.replace(/-/g, " "));
  const normalizedName = normalizeText(item.name);

  if (item.slug.toLowerCase() === normalizedQuery.replace(/\s+/g, "-")) {
    return 100;
  }
  if (normalizedSlug === normalizedQuery || normalizedName === normalizedQuery) {
    return 95;
  }

  const normalizedTerms = item.searchTerms
    .map((term) => normalizeText(term))
    .filter(Boolean);
  if (normalizedTerms.some((term) => term === normalizedQuery)) {
    return 90;
  }

  if (
    normalizedSlug.includes(normalizedQuery) ||
    normalizedName.includes(normalizedQuery) ||
    normalizedTerms.some((term) => term.includes(normalizedQuery))
  ) {
    return 80;
  }

  if (queryTokens.length === 0) return 0;

  const candidateTokens = new Set([
    ...tokenizeNormalized(item.slug.replace(/-/g, " ")),
    ...tokenizeNormalized(item.name),
    ...normalizedTerms.flatMap((term) => tokenizeNormalized(term)),
  ]);

  let matches = 0;
  for (const token of queryTokens) {
    if (candidateTokens.has(token)) {
      matches += 1;
      continue;
    }
    if (
      token.length >= 4 &&
      Array.from(candidateTokens).some(
        (cand) => cand.startsWith(token) || token.startsWith(cand)
      )
    ) {
      matches += 0.75;
    }
  }

  if (matches === 0) return 0;
  return Math.round(15 + (matches / queryTokens.length) * 60);
}

/**
 * Ranks canonical products against a free-text query or partial slug for resolution
 * and self-recovery suggestions.
 */
export function suggestCanonicalProducts(
  query: string,
  catalog: readonly CatalogSuggestionSource[],
  limit = 5
): ProductSuggestion[] {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return [];
  const queryTokens = tokenizeNormalized(query);

  return catalog
    .map((item) => ({
      slug: item.slug,
      name: item.name,
      score: scoreCatalogMatch(normalizedQuery, queryTokens, item),
    }))
    .filter((entry) => entry.score >= 25)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.slug.localeCompare(b.slug);
    })
    .slice(0, limit);
}
