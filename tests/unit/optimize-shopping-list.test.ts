import { describe, expect, it } from "vitest";
import type { ProductPriceSummary } from "@/features/basket/domain/basket-types";
import {
  optimizeShoppingList,
  shoppingOptimizeRequestSchema,
} from "@/features/basket/domain/optimize-shopping-list";
import {
  categoryFilterSchema,
  normalizeRegionParam,
  regionFilterSchema,
  suggestCanonicalProducts,
  tierFilterSchema,
  type CatalogSuggestionSource,
} from "@/features/basket/domain/query-filters";

const CATALOG: CatalogSuggestionSource[] = [
  {
    slug: "harina-maiz-precocida",
    name: "Harina de Maíz Precocida",
    searchTerms: ["harina de maiz", "harina pan"],
  },
  {
    slug: "aceite-vegetal",
    name: "Aceite Vegetal Comestible",
    searchTerms: ["aceite vegetal", "aceite soya", "aceite maiz"],
  },
  {
    slug: "arroz-blanco",
    name: "Arroz Blanco de Mesa",
    searchTerms: ["arroz"],
  },
];

const PRODUCTS: ProductPriceSummary[] = [
  {
    id: 1,
    slug: "harina-maiz-precocida",
    name: "Harina de Maíz Precocida",
    category: "grains_flours",
    baseUnit: "kg",
    basketMonthlyQty: 8,
    cheapestUnitUsdBcv: 0.74,
    averageUnitUsdBcv: 0.95,
    medianUnitUsdBcv: 0.95,
    cheapestUnitVes: 680,
    averageUnitVes: 874,
    cheapestUnitUsdParallel: 0.62,
    averageUnitUsdParallel: 0.79,
    cheapestRetailerName: "Bahía Supermarket",
    cheapestRetailerSlug: "bahia-la-guaira",
    robustCheapestUnitUsdBcv: 0.74,
    robustCheapestUnitVes: 680,
    robustCheapestUnitUsdParallel: 0.62,
    robustCheapestRetailerName: "Bahía Supermarket",
    robustCheapestRetailerSlug: "bahia-la-guaira",
    spreadPct: 50,
    robustSpreadPct: 50,
    outlierCount: 0,
    needsArbitration: false,
    monthlyContributionUsdBcv: 5.92,
    robustMonthlyContributionUsdBcv: 5.92,
    inStockAny: true,
    retailerCount: 2,
    retailers: [
      {
        retailerSlug: "bahia-la-guaira",
        retailerName: "Bahía Supermarket",
        externalSku: "h-1",
        rawTitle: "Harina PAN 1kg",
        originalAmount: 0.74,
        originalCurrency: "USD",
        priceUsdBcv: 0.74,
        priceVes: 680,
        priceUsdParallel: 0.62,
        packageSize: 1,
        packageUnit: "kg",
        normalizedUnitPriceUsd: 0.74,
        inStock: true,
        matchConfidence: 0.96,
        productTier: "standard",
        arbitrationReason: null,
        matchedSkuCount: 1,
        deltaVsCheapestPct: 0,
        outlierStatus: "normal",
        deviationFromMedianPct: -22.11,
        alternatives: [],
        storeAvailabilityCount: null,
        productUrl: null,
        region: "La Guaira",
        observedAt: "2026-12-01T10:00:00Z",
      },
      {
        retailerSlug: "farmatodo-ve",
        retailerName: "Farmatodo",
        externalSku: "h-2",
        rawTitle: "Harina PAN 1kg",
        originalAmount: 1.11,
        originalCurrency: "USD",
        priceUsdBcv: 1.11,
        priceVes: 1021,
        priceUsdParallel: 0.92,
        packageSize: 1,
        packageUnit: "kg",
        normalizedUnitPriceUsd: 1.11,
        inStock: true,
        matchConfidence: 0.96,
        productTier: "standard",
        arbitrationReason: null,
        matchedSkuCount: 1,
        deltaVsCheapestPct: 50,
        outlierStatus: "normal",
        deviationFromMedianPct: 16.84,
        alternatives: [],
        storeAvailabilityCount: 30,
        productUrl: null,
        region: "La Guaira / Caracas",
        observedAt: "2026-12-01T10:00:00Z",
      },
    ],
  },
  {
    id: 2,
    slug: "aceite-vegetal",
    name: "Aceite Vegetal Comestible",
    category: "oils_fats",
    baseUnit: "l",
    basketMonthlyQty: 2,
    cheapestUnitUsdBcv: 1.2,
    averageUnitUsdBcv: 2.35,
    medianUnitUsdBcv: 2.35,
    cheapestUnitVes: 1104,
    averageUnitVes: 2162,
    cheapestUnitUsdParallel: 1.0,
    averageUnitUsdParallel: 1.96,
    cheapestRetailerName: "Punto al Mayor",
    cheapestRetailerSlug: "puntoalmayor-la-guaira",
    robustCheapestUnitUsdBcv: 2.2,
    robustCheapestUnitVes: 2024,
    robustCheapestUnitUsdParallel: 1.83,
    robustCheapestRetailerName: "Farmatodo",
    robustCheapestRetailerSlug: "farmatodo-ve",
    spreadPct: 108.33,
    robustSpreadPct: 13.64,
    outlierCount: 1,
    needsArbitration: true,
    monthlyContributionUsdBcv: 2.4,
    robustMonthlyContributionUsdBcv: 4.4,
    inStockAny: true,
    retailerCount: 3,
    retailers: [
      {
        retailerSlug: "puntoalmayor-la-guaira",
        retailerName: "Punto al Mayor",
        externalSku: "a-0",
        rawTitle: "Aceite Sospechoso 1L",
        originalAmount: 1.2,
        originalCurrency: "USD",
        priceUsdBcv: 1.2,
        priceVes: 1104,
        priceUsdParallel: 1.0,
        packageSize: 1,
        packageUnit: "l",
        normalizedUnitPriceUsd: 1.2,
        inStock: true,
        matchConfidence: 0.86,
        productTier: "basic",
        arbitrationReason: null,
        matchedSkuCount: 1,
        deltaVsCheapestPct: 0,
        outlierStatus: "low_outlier",
        deviationFromMedianPct: -48.94,
        alternatives: [],
        storeAvailabilityCount: null,
        productUrl: null,
        region: "La Guaira",
        observedAt: "2026-12-01T10:00:00Z",
      },
      {
        retailerSlug: "farmatodo-ve",
        retailerName: "Farmatodo",
        externalSku: "a-1",
        rawTitle: "Aceite Mazeite 1L",
        originalAmount: 2.2,
        originalCurrency: "USD",
        priceUsdBcv: 2.2,
        priceVes: 2024,
        priceUsdParallel: 1.83,
        packageSize: 1,
        packageUnit: "l",
        normalizedUnitPriceUsd: 2.2,
        inStock: true,
        matchConfidence: 0.96,
        productTier: "standard",
        arbitrationReason: null,
        matchedSkuCount: 1,
        deltaVsCheapestPct: 83.33,
        outlierStatus: "normal",
        deviationFromMedianPct: -6.38,
        alternatives: [],
        storeAvailabilityCount: 25,
        productUrl: null,
        region: "La Guaira / Caracas",
        observedAt: "2026-12-01T10:00:00Z",
      },
      {
        retailerSlug: "bahia-la-guaira",
        retailerName: "Bahía Supermarket",
        externalSku: "a-2",
        rawTitle: "Aceite Vatel 1L",
        originalAmount: 2.5,
        originalCurrency: "USD",
        priceUsdBcv: 2.5,
        priceVes: 2300,
        priceUsdParallel: 2.08,
        packageSize: 1,
        packageUnit: "l",
        normalizedUnitPriceUsd: 2.5,
        inStock: true,
        matchConfidence: 0.96,
        productTier: "standard",
        arbitrationReason: null,
        matchedSkuCount: 1,
        deltaVsCheapestPct: 108.33,
        outlierStatus: "normal",
        deviationFromMedianPct: 6.38,
        alternatives: [],
        storeAvailabilityCount: null,
        productUrl: null,
        region: "La Guaira",
        observedAt: "2026-12-01T10:00:00Z",
      },
    ],
  },
];

describe("query-filters and optimize-shopping-list", () => {
  it("enforces closed Zod enum constraints for region, tier, and category", () => {
    expect(regionFilterSchema.parse(normalizeRegionParam("La Guaira"))).toBe(
      "la-guaira"
    );
    expect(regionFilterSchema.parse(normalizeRegionParam(undefined))).toBe(
      "all"
    );
    expect(
      regionFilterSchema.safeParse(normalizeRegionParam("Vargas")).success
    ).toBe(false);
    expect(tierFilterSchema.safeParse("luxury").success).toBe(false);
    expect(categoryFilterSchema.safeParse("electronics").success).toBe(false);
    expect(tierFilterSchema.parse("premium_imported")).toBe("premium_imported");
  });

  it("resolves free-text queries and partial slugs into canonical suggestions", () => {
    const harina = suggestCanonicalProducts("harina PAN", CATALOG);
    expect(harina[0]?.slug).toBe("harina-maiz-precocida");

    const typoSlug = suggestCanonicalProducts("harina-pan", CATALOG);
    expect(typoSlug[0]?.slug).toBe("harina-maiz-precocida");

    expect(suggestCanonicalProducts("playstation-5", CATALOG)).toStrictEqual(
      []
    );
  });

  it("computes split-store picks, single-store ranking, outlier exclusion, and unmatched items", () => {
    const request = shoppingOptimizeRequestSchema.parse({
      items: [
        { queryOrSlug: "harina PAN", quantity: 2 },
        { queryOrSlug: "aceite", quantity: 1 },
        { queryOrSlug: "playstation 5", quantity: 1 },
      ],
      region: "la-guaira",
      tier: "standard",
      excludeOutliers: true,
      onlyInStock: true,
    });

    const plan = optimizeShoppingList({
      request,
      products: PRODUCTS,
      catalog: CATALOG,
    });

    expect(plan.resolvedItems).toHaveLength(2);
    expect(plan.unmatchedItems).toHaveLength(1);
    expect(plan.unmatchedItems[0].queryOrSlug).toBe("playstation 5");

    // Split picks: Bahía for harina (2 * 0.74 = 1.48) + Farmatodo for aceite (1 * 2.20 = 2.20) = $3.68
    expect(plan.splitPlan.totalUsdBcv).toBe(3.68);
    expect(plan.splitPlan.picks.map((p) => p.retailerSlug)).toStrictEqual([
      "bahia-la-guaira",
      "farmatodo-ve",
    ]);

    // Single store: Bahía (1.48 + 2.50 = 3.98) beats Farmatodo (2.22 + 2.20 = 4.42)
    expect(plan.singleStoreRanking[0].retailerSlug).toBe("bahia-la-guaira");
    expect(plan.singleStoreRanking[0].isCompleteBasket).toBe(true);
    expect(plan.singleStoreRanking[0].totalUsdBcv).toBe(3.98);
    expect(plan.savingsVsBestSingleStoreUsdBcv).toBe(0.3);
    expect(plan.savingsVsBestSingleStorePct).toBeCloseTo(7.54, 2);
  });
});
