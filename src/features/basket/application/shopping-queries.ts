import { catalogRepository } from "@/features/catalog/infrastructure/catalog-repository";
import {
  analyzePriceDispersion,
  classifySinglePriceAgainstReference,
} from "../domain/dispersion-outliers";
import {
  optimizeShoppingList,
  type ShoppingOptimizeRequest,
} from "../domain/optimize-shopping-list";
import {
  resolveRegionSearchTerm,
  suggestCanonicalProducts,
  type ProductSuggestion,
  type RegionFilter,
  type TierFilter,
} from "../domain/query-filters";
import {
  getDashboardSnapshot,
  getProductDetailSnapshot,
} from "./get-dashboard-snapshot";

export async function getCatalogItems() {
  const catalog = await catalogRepository.getActiveCanonicalProducts();
  return catalog.map((item) => ({
    slug: item.slug,
    name: item.name,
    category: item.category,
    baseUnit: item.baseUnit,
    basketMonthlyQty: item.basketMonthlyQty,
    searchTerms: item.searchTerms,
  }));
}

export async function getAnomaliesSnapshot() {
  const snapshot = await getDashboardSnapshot("all");
  const flaggedProducts = snapshot.basket.products
    .filter((p) => p.needsArbitration || p.outlierCount > 0)
    .sort((a, b) => (b.spreadPct ?? 0) - (a.spreadPct ?? 0))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      baseUnit: p.baseUnit,
      spreadPct: p.spreadPct,
      robustSpreadPct: p.robustSpreadPct,
      outlierCount: p.outlierCount,
      cheapestRetailerName: p.cheapestRetailerName,
      cheapestUnitUsdBcv: p.cheapestUnitUsdBcv,
      robustCheapestUnitUsdBcv: p.robustCheapestUnitUsdBcv,
      medianUnitUsdBcv: p.medianUnitUsdBcv,
    }));

  return {
    generatedAt: snapshot.generatedAt,
    digest: snapshot.anomalyDigest,
    flaggedProductsCount: snapshot.basket.flaggedProductsCount,
    outlierOffersCount: snapshot.basket.outlierOffersCount,
    flaggedProducts,
  };
}

export async function getMarketOverview(region: RegionFilter) {
  const snapshot = await getDashboardSnapshot(resolveRegionSearchTerm(region));
  const topAnomalies = snapshot.basket.products
    .filter((p) => p.needsArbitration || p.outlierCount > 0)
    .sort((a, b) => (b.spreadPct ?? 0) - (a.spreadPct ?? 0))
    .slice(0, 5)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      spreadPct: p.spreadPct,
      robustSpreadPct: p.robustSpreadPct,
      outlierCount: p.outlierCount,
    }));

  return {
    generatedAt: snapshot.generatedAt,
    region,
    rates: snapshot.rates,
    basketSummary: {
      estimatedMonthlyBasketUsdBcv: snapshot.basket.estimatedMonthlyBasketUsdBcv,
      estimatedMonthlyBasketRobustUsdBcv:
        snapshot.basket.estimatedMonthlyBasketRobustUsdBcv,
      estimatedMonthlyBasketMedianUsdBcv:
        snapshot.basket.estimatedMonthlyBasketMedianUsdBcv,
      estimatedMonthlyBasketAvgUsdBcv:
        snapshot.basket.estimatedMonthlyBasketAvgUsdBcv,
      estimatedMonthlyBasketVes: snapshot.basket.estimatedMonthlyBasketVes,
      estimatedMonthlyBasketUsdParallel:
        snapshot.basket.estimatedMonthlyBasketUsdParallel,
      coveredProductsCount: snapshot.basket.coveredProductsCount,
      totalProductsCount: snapshot.basket.totalProductsCount,
      coveragePct: snapshot.basket.coveragePct,
      flaggedProductsCount: snapshot.basket.flaggedProductsCount,
      outlierOffersCount: snapshot.basket.outlierOffersCount,
      benchmarkDeltaPct: snapshot.basket.benchmarkDeltaPct,
      benchmarkReferenceLabel: snapshot.basket.benchmarkReferenceLabel,
    },
    topAnomalies,
    anomalyDigest: snapshot.anomalyDigest,
  };
}

export async function findBestPlacesToBuy(request: ShoppingOptimizeRequest) {
  const [snapshot, catalog] = await Promise.all([
    getDashboardSnapshot(resolveRegionSearchTerm(request.region)),
    catalogRepository.getActiveCanonicalProducts(),
  ]);

  const plan = optimizeShoppingList({
    request,
    products: snapshot.basket.products,
    catalog,
  });

  return {
    generatedAt: snapshot.generatedAt,
    region: request.region,
    tier: request.tier,
    excludeOutliers: request.excludeOutliers,
    onlyInStock: request.onlyInStock,
    rates: snapshot.rates,
    ...plan,
  };
}

export type FilteredProductDetailResult =
  | {
      found: false;
      error: "PRODUCT_SLUG_NOT_FOUND";
      receivedSlug: string;
      catalogCount: number;
      suggestions: ProductSuggestion[];
      availableSlugsHint: string;
      nextAction: string;
    }
  | {
      found: true;
      data: {
        product: NonNullable<
          Awaited<ReturnType<typeof getProductDetailSnapshot>>
        >["product"];
        rates: NonNullable<
          Awaited<ReturnType<typeof getProductDetailSnapshot>>
        >["rates"];
        history: NonNullable<
          Awaited<ReturnType<typeof getProductDetailSnapshot>>
        >["history"];
        appliedFilters: {
          region: RegionFilter;
          tier: TierFilter;
          onlyInStock: boolean;
        };
      };
    };

export async function getFilteredProductDetail(
  slug: string,
  filters: {
    region: RegionFilter;
    tier: TierFilter;
    onlyInStock: boolean;
  }
): Promise<FilteredProductDetailResult> {
  const detail = await getProductDetailSnapshot(slug);
  if (!detail) {
    const catalog = await catalogRepository.getActiveCanonicalProducts();
    const suggestions = suggestCanonicalProducts(
      slug.replace(/-/g, " "),
      catalog,
      5
    );
    return {
      found: false,
      error: "PRODUCT_SLUG_NOT_FOUND",
      receivedSlug: slug,
      catalogCount: catalog.length,
      suggestions,
      availableSlugsHint:
        "Read resource harpy://catalog/items for all 41 valid slugs.",
      nextAction:
        suggestions.length > 0
          ? "Retry compare_product_prices using an exact slug from suggestions."
          : "Product is not in the 41-item canonical basket. Inform the user without inventing prices.",
    };
  }

  const regionTerm = resolveRegionSearchTerm(filters.region);
  const filteredRetailers = detail.product.retailers.filter((r) => {
    if (
      regionTerm !== "all" &&
      !r.region.toLowerCase().includes(regionTerm)
    ) {
      return false;
    }
    if (filters.tier !== "all" && r.productTier !== filters.tier) {
      return false;
    }
    if (filters.onlyInStock && !r.inStock) {
      return false;
    }
    return true;
  });

  const inStockPool = filteredRetailers.filter((r) => r.inStock);
  const pool = inStockPool.length > 0 ? inStockPool : filteredRetailers;
  const prices = pool.map((r) => r.normalizedUnitPriceUsd);
  const dispersion = analyzePriceDispersion(prices);
  const minUnit =
    prices.length > 0 ? Math.min(...prices) : null;
  const avg = (vals: number[]) =>
    vals.length > 0
      ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10000) /
        10000
      : null;

  const cheapest =
    minUnit !== null
      ? pool.find((r) => r.normalizedUnitPriceUsd === minUnit) ?? pool[0]
      : null;
  const poolIndexByRow = new Map(pool.map((row, idx) => [row, idx]));
  const visibleSlugs = new Set(filteredRetailers.map((r) => r.retailerSlug));

  return {
    found: true,
    data: {
      product: {
        ...detail.product,
        cheapestUnitUsdBcv: cheapest?.normalizedUnitPriceUsd ?? null,
        averageUnitUsdBcv: avg(prices),
        medianUnitUsdBcv: dispersion.median,
        cheapestRetailerName: cheapest?.retailerName ?? null,
        cheapestRetailerSlug: cheapest?.retailerSlug ?? null,
        spreadPct: dispersion.rawSpreadPct,
        robustSpreadPct: dispersion.robustSpreadPct,
        outlierCount: dispersion.outlierCount,
        needsArbitration: dispersion.needsArbitration,
        inStockAny: inStockPool.length > 0,
        retailerCount: filteredRetailers.length,
        retailers: filteredRetailers.map((r) => {
          const poolIdx = poolIndexByRow.get(r);
          const outlierInfo =
            poolIdx !== undefined
              ? dispersion.classifications[poolIdx]
              : classifySinglePriceAgainstReference(
                  r.normalizedUnitPriceUsd,
                  dispersion.median,
                  dispersion.mad,
                  pool.length
                );
          return {
            ...r,
            deltaVsCheapestPct:
              minUnit && minUnit > 0
                ? Math.round(
                    ((r.normalizedUnitPriceUsd - minUnit) / minUnit) * 10000
                  ) / 100
                : null,
            outlierStatus: outlierInfo.status,
            deviationFromMedianPct: outlierInfo.deviationFromMedianPct,
          };
        }),
      },
      rates: detail.rates,
      history: detail.history.filter((point) =>
        visibleSlugs.has(point.retailerSlug)
      ),
      appliedFilters: filters,
    },
  };
}
