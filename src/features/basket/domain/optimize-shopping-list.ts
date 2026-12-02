import { z } from "zod";
import type {
  ProductPriceSummary,
  RetailerPriceBreakdown,
} from "./basket-types";
import {
  regionFilterSchema,
  suggestCanonicalProducts,
  tierFilterSchema,
  type CatalogSuggestionSource,
  type ProductSuggestion,
} from "./query-filters";

export const shoppingOptimizeRequestSchema = z.object({
  items: z
    .array(
      z.object({
        queryOrSlug: z
          .string()
          .trim()
          .min(1)
          .max(120)
          .describe("Canonical product slug or free-text Spanish product name."),
        quantity: z
          .number()
          .finite()
          .positive()
          .max(100)
          .default(1)
          .describe("Desired quantity in product base units (kg, l, or unit)."),
      })
    )
    .min(1)
    .max(25),
  region: regionFilterSchema,
  tier: tierFilterSchema,
  excludeOutliers: z
    .boolean()
    .default(true)
    .describe("Prefer non-outlier offers when computing best store options."),
  onlyInStock: z
    .boolean()
    .default(true)
    .describe("Restrict recommendations to in-stock SKUs."),
});

export type ShoppingOptimizeRequest = z.infer<
  typeof shoppingOptimizeRequestSchema
>;

export interface ResolvedShoppingItem {
  queryOrSlug: string;
  canonicalSlug: string;
  canonicalName: string;
  baseUnit: string;
  quantity: number;
}

export interface UnmatchedShoppingItem {
  queryOrSlug: string;
  suggestions: ProductSuggestion[];
}

export interface SplitPickItem {
  canonicalSlug: string;
  canonicalName: string;
  quantity: number;
  baseUnit: string;
  retailerSlug: string;
  retailerName: string;
  rawTitle: string;
  unitPriceUsdBcv: number;
  lineTotalUsdBcv: number;
  lineTotalVes: number;
  lineTotalUsdParallel: number | null;
  productTier: string | null;
  outlierStatus: string;
}

export interface SingleStorePlanItem {
  canonicalSlug: string;
  canonicalName: string;
  quantity: number;
  rawTitle: string;
  unitPriceUsdBcv: number;
  lineTotalUsdBcv: number;
  lineTotalVes: number;
}

export interface SingleStoreRankingEntry {
  retailerSlug: string;
  retailerName: string;
  region: string;
  coveredCount: number;
  requestedAvailableCount: number;
  isCompleteBasket: boolean;
  totalUsdBcv: number;
  totalVes: number;
  totalUsdParallel: number | null;
  missingSlugs: string[];
  items: SingleStorePlanItem[];
}

export interface ShoppingPlanResult {
  resolvedItems: ResolvedShoppingItem[];
  unmatchedItems: UnmatchedShoppingItem[];
  unavailableSlugs: string[];
  splitPlan: {
    picks: SplitPickItem[];
    totalUsdBcv: number;
    totalVes: number;
    totalUsdParallel: number | null;
    retailersUsed: Array<{
      retailerSlug: string;
      retailerName: string;
      itemCount: number;
      subtotalUsdBcv: number;
    }>;
  };
  singleStoreRanking: SingleStoreRankingEntry[];
  savingsVsBestSingleStoreUsdBcv: number | null;
  savingsVsBestSingleStorePct: number | null;
}

const MIN_RESOLUTION_SCORE = 40;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function filterRetailerOffers(
  retailers: readonly RetailerPriceBreakdown[],
  request: ShoppingOptimizeRequest
): RetailerPriceBreakdown[] {
  const baseEligible = retailers.filter((offer) => {
    if (request.onlyInStock && !offer.inStock) return false;
    if (request.tier !== "all" && offer.productTier !== request.tier) {
      return false;
    }
    return true;
  });

  if (!request.excludeOutliers) return baseEligible;
  const normalOnly = baseEligible.filter(
    (offer) => offer.outlierStatus === "normal"
  );
  return normalOnly.length > 0 ? normalOnly : baseEligible;
}

/**
 * Computes optimal split-chain picks and full-basket single-store rankings
 * for an arbitrary shopping list over current product summaries.
 */
export function optimizeShoppingList(params: {
  request: ShoppingOptimizeRequest;
  products: readonly ProductPriceSummary[];
  catalog: readonly CatalogSuggestionSource[];
}): ShoppingPlanResult {
  const { request, products, catalog } = params;
  const productBySlug = new Map(products.map((p) => [p.slug, p]));
  const aggregated = new Map<string, ResolvedShoppingItem>();
  const unmatchedItems: UnmatchedShoppingItem[] = [];

  for (const item of request.items) {
    const suggestions = suggestCanonicalProducts(item.queryOrSlug, catalog, 3);
    const best = suggestions[0];
    if (!best || best.score < MIN_RESOLUTION_SCORE) {
      unmatchedItems.push({ queryOrSlug: item.queryOrSlug, suggestions });
      continue;
    }
    const product = productBySlug.get(best.slug);
    const existing = aggregated.get(best.slug);
    if (existing) {
      existing.quantity = round2(existing.quantity + item.quantity);
    } else {
      aggregated.set(best.slug, {
        queryOrSlug: item.queryOrSlug,
        canonicalSlug: best.slug,
        canonicalName: product?.name ?? best.name,
        baseUnit: product?.baseUnit ?? "unit",
        quantity: round2(item.quantity),
      });
    }
  }

  const resolvedItems = Array.from(aggregated.values());
  const unavailableSlugs: string[] = [];
  const picks: SplitPickItem[] = [];
  const storeMap = new Map<
    string,
    {
      retailerName: string;
      region: string;
      totalUsdBcv: number;
      totalVes: number;
      parallelSum: number;
      hasAllParallel: boolean;
      items: SingleStorePlanItem[];
    }
  >();

  const availableSlugs: string[] = [];

  for (const item of resolvedItems) {
    const summary = productBySlug.get(item.canonicalSlug);
    const eligible = summary
      ? filterRetailerOffers(summary.retailers, request).sort(
          (a, b) => a.normalizedUnitPriceUsd - b.normalizedUnitPriceUsd
        )
      : [];

    if (eligible.length === 0) {
      unavailableSlugs.push(item.canonicalSlug);
      continue;
    }

    availableSlugs.push(item.canonicalSlug);
    const winner = eligible[0];
    const unitVes = winner.priceVes / winner.packageSize;
    const unitParallel =
      winner.priceUsdParallel !== null
        ? winner.priceUsdParallel / winner.packageSize
        : null;

    picks.push({
      canonicalSlug: item.canonicalSlug,
      canonicalName: item.canonicalName,
      quantity: item.quantity,
      baseUnit: item.baseUnit,
      retailerSlug: winner.retailerSlug,
      retailerName: winner.retailerName,
      rawTitle: winner.rawTitle,
      unitPriceUsdBcv: winner.normalizedUnitPriceUsd,
      lineTotalUsdBcv: round2(winner.normalizedUnitPriceUsd * item.quantity),
      lineTotalVes: round2(unitVes * item.quantity),
      lineTotalUsdParallel:
        unitParallel !== null ? round2(unitParallel * item.quantity) : null,
      productTier: winner.productTier ?? null,
      outlierStatus: winner.outlierStatus,
    });

    for (const offer of eligible) {
      const entry = storeMap.get(offer.retailerSlug) ?? {
        retailerName: offer.retailerName,
        region: offer.region,
        totalUsdBcv: 0,
        totalVes: 0,
        parallelSum: 0,
        hasAllParallel: true,
        items: [],
      };
      const lineUsd = round2(offer.normalizedUnitPriceUsd * item.quantity);
      const lineVes = round2(
        (offer.priceVes / offer.packageSize) * item.quantity
      );
      entry.totalUsdBcv = round2(entry.totalUsdBcv + lineUsd);
      entry.totalVes = round2(entry.totalVes + lineVes);
      if (offer.priceUsdParallel !== null) {
        entry.parallelSum +=
          (offer.priceUsdParallel / offer.packageSize) * item.quantity;
      } else {
        entry.hasAllParallel = false;
      }
      entry.items.push({
        canonicalSlug: item.canonicalSlug,
        canonicalName: item.canonicalName,
        quantity: item.quantity,
        rawTitle: offer.rawTitle,
        unitPriceUsdBcv: offer.normalizedUnitPriceUsd,
        lineTotalUsdBcv: lineUsd,
        lineTotalVes: lineVes,
      });
      storeMap.set(offer.retailerSlug, entry);
    }
  }

  const splitTotalUsdBcv = round2(
    picks.reduce((sum, p) => sum + p.lineTotalUsdBcv, 0)
  );
  const splitTotalVes = round2(
    picks.reduce((sum, p) => sum + p.lineTotalVes, 0)
  );
  const splitHasAllParallel =
    picks.length > 0 && picks.every((p) => p.lineTotalUsdParallel !== null);
  const splitTotalUsdParallel = splitHasAllParallel
    ? round2(
        picks.reduce((sum, p) => sum + (p.lineTotalUsdParallel ?? 0), 0)
      )
    : null;

  const retailerSplitMap = new Map<
    string,
    { retailerSlug: string; retailerName: string; itemCount: number; subtotalUsdBcv: number }
  >();
  for (const pick of picks) {
    const agg = retailerSplitMap.get(pick.retailerSlug) ?? {
      retailerSlug: pick.retailerSlug,
      retailerName: pick.retailerName,
      itemCount: 0,
      subtotalUsdBcv: 0,
    };
    agg.itemCount += 1;
    agg.subtotalUsdBcv = round2(agg.subtotalUsdBcv + pick.lineTotalUsdBcv);
    retailerSplitMap.set(pick.retailerSlug, agg);
  }

  const singleStoreRanking: SingleStoreRankingEntry[] = Array.from(
    storeMap.entries()
  )
    .map(([retailerSlug, data]) => {
      const coveredSlugs = new Set(data.items.map((i) => i.canonicalSlug));
      const missingSlugs = availableSlugs.filter((s) => !coveredSlugs.has(s));
      return {
        retailerSlug,
        retailerName: data.retailerName,
        region: data.region,
        coveredCount: data.items.length,
        requestedAvailableCount: availableSlugs.length,
        isCompleteBasket: missingSlugs.length === 0 && availableSlugs.length > 0,
        totalUsdBcv: data.totalUsdBcv,
        totalVes: data.totalVes,
        totalUsdParallel: data.hasAllParallel ? round2(data.parallelSum) : null,
        missingSlugs,
        items: data.items,
      };
    })
    .sort((a, b) => {
      if (b.coveredCount !== a.coveredCount) {
        return b.coveredCount - a.coveredCount;
      }
      return a.totalUsdBcv - b.totalUsdBcv;
    });

  const bestCompleteSingle = singleStoreRanking.find((s) => s.isCompleteBasket);
  const savingsVsBestSingleStoreUsdBcv = bestCompleteSingle
    ? round2(bestCompleteSingle.totalUsdBcv - splitTotalUsdBcv)
    : null;
  const savingsVsBestSingleStorePct =
    bestCompleteSingle && bestCompleteSingle.totalUsdBcv > 0
      ? round2(
          ((bestCompleteSingle.totalUsdBcv - splitTotalUsdBcv) /
            bestCompleteSingle.totalUsdBcv) *
            100
        )
      : null;

  return {
    resolvedItems,
    unmatchedItems,
    unavailableSlugs,
    splitPlan: {
      picks,
      totalUsdBcv: splitTotalUsdBcv,
      totalVes: splitTotalVes,
      totalUsdParallel: splitTotalUsdParallel,
      retailersUsed: Array.from(retailerSplitMap.values()).sort(
        (a, b) => b.subtotalUsdBcv - a.subtotalUsdBcv
      ),
    },
    singleStoreRanking,
    savingsVsBestSingleStoreUsdBcv,
    savingsVsBestSingleStorePct,
  };
}
