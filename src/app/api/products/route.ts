import { NextRequest, NextResponse } from "next/server";
import { getDashboardSnapshot } from "@/features/basket/application/get-dashboard-snapshot";
import {
  categoryFilterSchema,
  normalizeRegionParam,
  regionFilterSchema,
  resolveRegionSearchTerm,
  tierFilterSchema,
} from "@/features/basket/domain/query-filters";
import { PUBLIC_API_CACHE_HEADERS } from "@/shared/lib/http/cache-headers";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const parsedRegion = regionFilterSchema.safeParse(
      normalizeRegionParam(params.get("region"))
    );
    const parsedCategory = categoryFilterSchema.safeParse(
      params.get("category") ?? "all"
    );
    const parsedTier = tierFilterSchema.safeParse(params.get("tier") ?? "all");

    if (!parsedRegion.success || !parsedCategory.success || !parsedTier.success) {
      return NextResponse.json(
        {
          error: "INVALID_FILTER_PARAMS",
          regionIssues: parsedRegion.success ? null : parsedRegion.error.flatten(),
          categoryIssues: parsedCategory.success
            ? null
            : parsedCategory.error.flatten(),
          tierIssues: parsedTier.success ? null : parsedTier.error.flatten(),
        },
        { status: 400 }
      );
    }

    const query = (params.get("q") ?? "").trim().toLowerCase();
    const onlyInStock = params.get("onlyInStock") === "true";
    const compact = params.get("compact") === "true";

    const snapshot = await getDashboardSnapshot(
      resolveRegionSearchTerm(parsedRegion.data)
    );

    const filtered = snapshot.basket.products
      .map((product) => {
        if (parsedTier.data === "all" && !onlyInStock) return product;
        const matchingRetailers = product.retailers.filter((r) => {
          if (parsedTier.data !== "all" && r.productTier !== parsedTier.data) {
            return false;
          }
          if (onlyInStock && !r.inStock) return false;
          return true;
        });
        const inStock = matchingRetailers.filter((r) => r.inStock);
        const pool = inStock.length > 0 ? inStock : matchingRetailers;
        const cheapest = pool[0] ?? null;
        return {
          ...product,
          cheapestUnitUsdBcv: cheapest?.normalizedUnitPriceUsd ?? null,
          cheapestRetailerName: cheapest?.retailerName ?? null,
          cheapestRetailerSlug: cheapest?.retailerSlug ?? null,
          inStockAny: inStock.length > 0,
          retailerCount: matchingRetailers.length,
          retailers: matchingRetailers,
        };
      })
      .filter((product) => {
        if (
          parsedCategory.data !== "all" &&
          product.category !== parsedCategory.data
        ) {
          return false;
        }
        if (query && !product.name.toLowerCase().includes(query) && !product.slug.includes(query)) {
          return false;
        }
        if (onlyInStock && !product.inStockAny) return false;
        if (parsedTier.data !== "all" && product.retailerCount === 0) {
          return false;
        }
        return true;
      });

    const products = compact
      ? filtered.map((p) => ({
          slug: p.slug,
          name: p.name,
          category: p.category,
          baseUnit: p.baseUnit,
          cheapestUnitUsdBcv: p.cheapestUnitUsdBcv,
          robustCheapestUnitUsdBcv: p.robustCheapestUnitUsdBcv,
          medianUnitUsdBcv: p.medianUnitUsdBcv,
          cheapestRetailerName: p.cheapestRetailerName,
          spreadPct: p.spreadPct,
          robustSpreadPct: p.robustSpreadPct,
          outlierCount: p.outlierCount,
          inStockAny: p.inStockAny,
          retailerCount: p.retailerCount,
        }))
      : filtered;

    return NextResponse.json(
      {
        generatedAt: snapshot.generatedAt,
        region: parsedRegion.data,
        tier: parsedTier.data,
        category: parsedCategory.data,
        rates: snapshot.rates,
        total: products.length,
        products,
      },
      { headers: PUBLIC_API_CACHE_HEADERS }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
