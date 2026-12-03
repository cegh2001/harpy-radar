"use client";

import { useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import type { BasketCategory } from "@/features/catalog/domain/canonical-basket";
import type { DashboardSnapshot } from "../application/get-dashboard-snapshot";
import {
  buildDashboardTabUrl,
  parseDashboardTab,
  type DashboardTab,
} from "../domain/dashboard-tab";
import { AnomalyDigestPanel } from "./anomaly-digest-panel";
import { BasketKpiGrid } from "./basket-kpi-grid";
import { BenchmarkComparisonChart } from "./benchmark-comparison-chart";
import { CategoryBreakdownChart } from "./category-breakdown-chart";
import { DashboardTabs } from "./dashboard-tabs";
import { CATEGORY_LABELS, type CurrencyDisplayMode } from "./formatters";
import { ProductPriceTable } from "./product-price-table";
import { RetailerStatusPanel } from "./retailer-status-panel";

interface DashboardClientShellProps {
  snapshot: DashboardSnapshot;
}

const REGIONS = [
  { id: "all", label: "Todas" },
  { id: "La Guaira", label: "La Guaira" },
  { id: "Caracas", label: "Caracas" },
];

const CURRENCY_MODES: Array<{ id: CurrencyDisplayMode; label: string }> = [
  { id: "usd_bcv", label: "USD (BCV)" },
  { id: "ves", label: "VES (Bs.)" },
  { id: "usd_parallel", label: "USD (Paralelo)" },
];

export function DashboardClientShell({ snapshot }: DashboardClientShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = parseDashboardTab(searchParams.get("tab"));

  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [currencyMode, setCurrencyMode] =
    useState<CurrencyDisplayMode>("usd_bcv");
  const [searchQuery, setSearchQuery] = useState<string>("");

  function handleSelectTab(nextTab: DashboardTab) {
    if (nextTab === activeTab) return;
    const nextUrl = buildDashboardTabUrl(
      pathname,
      searchParams.toString(),
      nextTab
    );
    window.history.pushState(null, "", nextUrl);
  }

  function handleResetFilters() {
    setRegionFilter("all");
    setCategoryFilter("all");
    setSearchQuery("");
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.basket.products
      .map((product) => {
        if (regionFilter === "all") return product;
        const matchingRetailers = product.retailers.filter((r) =>
          r.region.toLowerCase().includes(regionFilter.toLowerCase())
        );
        if (matchingRetailers.length === 0) {
          return {
            ...product,
            cheapestUnitUsdBcv: null,
            averageUnitUsdBcv: null,
            cheapestUnitVes: null,
            averageUnitVes: null,
            cheapestUnitUsdParallel: null,
            averageUnitUsdParallel: null,
            cheapestRetailerName: null,
            cheapestRetailerSlug: null,
            spreadPct: null,
            inStockAny: false,
            retailerCount: 0,
            retailers: [],
          };
        }
        const inStockList = matchingRetailers.filter((r) => r.inStock);
        const pool = inStockList.length > 0 ? inStockList : matchingRetailers;
        const cheapest = pool[0];
        const avg = (values: number[]) =>
          Math.round(
            (values.reduce((s, v) => s + v, 0) / values.length) * 10000
          ) / 10000;
        const parallelUnits = pool
          .filter((r) => r.priceUsdParallel !== null)
          .map((r) => (r.priceUsdParallel as number) / r.packageSize);

        return {
          ...product,
          cheapestUnitUsdBcv: cheapest.normalizedUnitPriceUsd,
          averageUnitUsdBcv: avg(pool.map((r) => r.normalizedUnitPriceUsd)),
          cheapestUnitVes: cheapest.priceVes / cheapest.packageSize,
          averageUnitVes: avg(pool.map((r) => r.priceVes / r.packageSize)),
          cheapestUnitUsdParallel:
            cheapest.priceUsdParallel !== null
              ? cheapest.priceUsdParallel / cheapest.packageSize
              : null,
          averageUnitUsdParallel:
            parallelUnits.length > 0 ? avg(parallelUnits) : null,
          cheapestRetailerName: cheapest.retailerName,
          cheapestRetailerSlug: cheapest.retailerSlug,
          retailerCount: matchingRetailers.length,
          inStockAny: inStockList.length > 0,
          retailers: matchingRetailers,
        };
      })
      .filter((product) => {
        if (categoryFilter !== "all" && product.category !== categoryFilter) {
          return false;
        }
        if (q && !product.name.toLowerCase().includes(q)) return false;
        return true;
      });
  }, [snapshot.basket.products, regionFilter, categoryFilter, searchQuery]);

  const activeRetailersCount = snapshot.retailers.filter(
    (r) => r.enabled
  ).length;
  const hasHealthAlerts = snapshot.heartbeats.some(
    (hb) =>
      !hb.isExecuting &&
      (hb.lastCycleStatus === "partial" || hb.lastCycleStatus === "failed")
  );
  const hasActiveFilters =
    regionFilter !== "all" ||
    categoryFilter !== "all" ||
    searchQuery.trim().length > 0;

  return (
    <main className="bg-[var(--bg-panel)]">
      <BasketKpiGrid basket={snapshot.basket} retailers={snapshot.retailers} />

      <DashboardTabs
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        productCount={filteredProducts.length}
        totalProductCount={snapshot.basket.totalProductsCount}
        activeRetailersCount={activeRetailersCount}
        totalRetailersCount={snapshot.retailers.length}
        hasHealthAlerts={hasHealthAlerts}
      />

      <section
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
        className="focus:outline-none"
      >
        {activeTab === "products" && (
          <>
            {snapshot.anomalyDigest && (
              <AnomalyDigestPanel digest={snapshot.anomalyDigest} />
            )}

            <div className="flex flex-col gap-2.5 border-b border-[var(--seam)] bg-[var(--bg-inset)] px-4 py-2.5 sm:px-6 sm:py-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative lg:order-2">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--ink-muted)]"
                />
                <input
                  type="search"
                  aria-label="Buscar producto"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar producto..."
                  className="min-h-9 w-full border border-[var(--seam)] bg-[var(--bg-panel)] py-1.5 pl-8 pr-7 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-best)] focus:outline-none sm:min-h-8 lg:w-64"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    aria-label="Limpiar búsqueda"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-2.5 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] sm:top-2"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:order-1">
                <div
                  role="group"
                  aria-label="Filtrar por región"
                  className="inline-flex border border-[var(--seam)] bg-[var(--bg-panel)]"
                >
                  {REGIONS.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => setRegionFilter(region.id)}
                      className={
                        regionFilter === region.id
                          ? "border-r border-[var(--seam)] bg-[var(--bg-best-tint)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent-best)] last:border-r-0 sm:px-3"
                          : "border-r border-[var(--seam)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors last:border-r-0 hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] sm:px-3"
                      }
                    >
                      {region.label}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Filtrar por categoría"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="min-h-8 flex-1 border border-[var(--seam)] bg-[var(--bg-panel)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] focus:border-[var(--accent-best)] focus:outline-none sm:flex-none sm:px-3"
                >
                  <option value="all">Todas las categorías</option>
                  {(Object.keys(CATEGORY_LABELS) as BasketCategory[]).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 lg:order-3">
                <div
                  role="group"
                  aria-label="Moneda de visualización"
                  className="inline-flex border border-[var(--seam)] bg-[var(--bg-panel)]"
                >
                  {CURRENCY_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setCurrencyMode(mode.id)}
                      className={
                        currencyMode === mode.id
                          ? "border-r border-[var(--seam)] bg-[var(--bg-elevated)] px-2 py-1.5 font-mono text-[11px] font-semibold text-[var(--accent-best)] last:border-r-0 sm:px-2.5"
                          : "border-r border-[var(--seam)] px-2 py-1.5 font-mono text-[11px] text-[var(--ink-muted)] transition-colors last:border-r-0 hover:text-[var(--ink-primary)] sm:px-2.5"
                      }
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <span className="border border-[var(--seam)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums">
                  {filteredProducts.length} /{" "}
                  {snapshot.basket.totalProductsCount}
                </span>
              </div>
            </div>

            <ProductPriceTable
              products={filteredProducts}
              currencyMode={currencyMode}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
            />
          </>
        )}

        {activeTab === "charts" && (
          <div className="grid grid-cols-1 divide-y divide-[var(--seam)] xl:grid-cols-12 xl:divide-x xl:divide-y-0">
            <div className="xl:col-span-7">
              <BenchmarkComparisonChart
                benchmarks={snapshot.benchmarks}
                harpyBasketUsd={snapshot.basket.estimatedMonthlyBasketUsdBcv}
                harpyAvgBasketUsd={
                  snapshot.basket.estimatedMonthlyBasketAvgUsdBcv
                }
                coveredCount={snapshot.basket.coveredProductsCount}
                totalCount={snapshot.basket.totalProductsCount}
              />
            </div>
            <div className="xl:col-span-5">
              <CategoryBreakdownChart
                categorySubtotals={snapshot.basket.categorySubtotals}
                totalMonthlyUsdBcv={
                  snapshot.basket.estimatedMonthlyBasketUsdBcv
                }
              />
            </div>
          </div>
        )}

        {activeTab === "health" && (
          <RetailerStatusPanel
            retailers={snapshot.retailers}
            heartbeats={snapshot.heartbeats}
          />
        )}
      </section>
    </main>
  );
}
