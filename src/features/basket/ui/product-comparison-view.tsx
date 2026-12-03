"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ProductDetailSnapshot } from "../application/get-dashboard-snapshot";
import type { ProductPriceSummary } from "../domain/basket-index";
import {
  CATEGORY_LABELS,
  formatPct,
  getDisplayUnitMeta,
  type CurrencyDisplayMode,
} from "./formatters";
import {
  computeComparisonViewStats,
  extractPresentationOptions,
  formatComparisonPackageValue,
  formatComparisonUnitValue,
} from "./product-comparison-helpers";
import { ProductComparisonTable } from "./product-comparison-table";
import { ProductHistoryChart } from "./product-history-chart";

interface ProductComparisonViewProps {
  product: ProductPriceSummary;
  history: ProductDetailSnapshot["history"];
}

const REGIONS = [
  { id: "all", label: "Todas" },
  { id: "La Guaira", label: "La Guaira" },
  { id: "Caracas", label: "Caracas" },
] as const;

const CURRENCY_MODES: Array<{ id: CurrencyDisplayMode; label: string }> = [
  { id: "usd_bcv", label: "USD (BCV)" },
  { id: "ves", label: "VES (Bs.)" },
  { id: "usd_parallel", label: "USD (Paralelo)" },
];

export function ProductComparisonView({
  product,
  history,
}: ProductComparisonViewProps) {
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [presentationFilter, setPresentationFilter] = useState<string>("all");
  const [currencyMode, setCurrencyMode] =
    useState<CurrencyDisplayMode>("usd_bcv");
  const [expandedChains, setExpandedChains] = useState<Record<string, boolean>>(
    {}
  );

  const unitMeta = getDisplayUnitMeta(product);

  const presentationOptions = useMemo(
    () => extractPresentationOptions(product.retailers, regionFilter),
    [product.retailers, regionFilter]
  );

  const activePresentation =
    presentationFilter !== "all" &&
    presentationOptions.some((opt) => opt.key === presentationFilter)
      ? presentationFilter
      : "all";

  const activeOption =
    presentationOptions.find((opt) => opt.key === activePresentation) ?? null;

  const viewStats = useMemo(
    () =>
      computeComparisonViewStats(
        product.retailers,
        regionFilter,
        activePresentation
      ),
    [product.retailers, regionFilter, activePresentation]
  );

  const filteredHistory = useMemo(() => {
    if (regionFilter === "all") return history;
    const visibleSlugs = new Set(
      viewStats.retailers.map((r) => r.retailerSlug)
    );
    return history.filter((point) => visibleSlugs.has(point.retailerSlug));
  }, [history, regionFilter, viewStats.retailers]);

  function toggleChain(retailerSlug: string) {
    setExpandedChains((prev) => ({
      ...prev,
      [retailerSlug]: !prev[retailerSlug],
    }));
  }

  return (
    <div className="min-h-screen bg-[var(--bg-ground)] text-[var(--ink-primary)]">
      <div className="mx-auto min-h-screen max-w-[1600px] border-[var(--seam)] bg-[var(--bg-panel)] min-[1601px]:border-x">
        <header className="graphite-dot-matrix border-b border-[var(--seam)] bg-[var(--bg-inset)] px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-best)] hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Volver al monitor
          </Link>
          <div className="mt-2.5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-3xl">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
                <span className="border border-[var(--seam)] bg-[var(--bg-panel)] px-2 py-0.5 text-[var(--ink-secondary)]">
                  {CATEGORY_LABELS[product.category]}
                </span>
                <span>
                  {unitMeta.isScaledDisplay
                    ? `Ref: ${unitMeta.referenceLabel}`
                    : `Base: ${product.baseUnit}`}
                </span>
                <span aria-hidden="true">·</span>
                <span>Canasta mensual: {unitMeta.monthlyQtyLabel}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 divide-y divide-[var(--seam)] border border-[var(--seam)] bg-[var(--bg-panel)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-4 py-2.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  {activeOption
                    ? `Mejor (${activeOption.label})`
                    : "Mejor unitario"}
                </div>
                <div className="mt-0.5 font-mono text-lg font-bold text-[var(--accent-best)] tabular-nums">
                  {activeOption ? (
                    formatComparisonPackageValue(
                      viewStats.cheapestPackageUsdBcv,
                      viewStats.cheapestPackageVes,
                      viewStats.cheapestPackageUsdParallel,
                      currencyMode
                    )
                  ) : (
                    <>
                      {formatComparisonUnitValue(
                        viewStats.cheapestUnitUsdBcv,
                        viewStats.cheapestUnitVes,
                        viewStats.cheapestUnitUsdParallel,
                        currencyMode,
                        unitMeta.scale
                      )}{" "}
                      / {unitMeta.unitLabel}
                    </>
                  )}
                </div>
              </div>

              <div className="px-4 py-2.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  {activeOption
                    ? `Promedio (${activeOption.label})`
                    : "Precio promedio"}
                </div>
                <div className="mt-0.5 font-mono text-lg font-bold text-[var(--ink-primary)] tabular-nums">
                  {activeOption ? (
                    formatComparisonPackageValue(
                      viewStats.averagePackageUsdBcv,
                      viewStats.averagePackageVes,
                      viewStats.averagePackageUsdParallel,
                      currencyMode
                    )
                  ) : (
                    <>
                      {formatComparisonUnitValue(
                        viewStats.averageUnitUsdBcv,
                        viewStats.averageUnitVes,
                        viewStats.averageUnitUsdParallel,
                        currencyMode,
                        unitMeta.scale
                      )}{" "}
                      / {unitMeta.unitLabel}
                    </>
                  )}
                </div>
              </div>

              <div className="px-4 py-2.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Dispersión entre cadenas
                </div>
                <div className="mt-0.5 font-mono text-lg font-bold text-[var(--accent-warn-soft)] tabular-nums">
                  {viewStats.outlierCount > 0
                    ? formatPct(
                        viewStats.robustSpreadPct ?? viewStats.spreadPct
                      )
                    : formatPct(viewStats.spreadPct)}
                </div>
                {viewStats.outlierCount > 0 && (
                  <div className="font-mono text-[10px] text-[var(--accent-warn)] tabular-nums">
                    Bruta: {formatPct(viewStats.spreadPct)} ·{" "}
                    {viewStats.outlierCount} atípico
                    {viewStats.outlierCount === 1 ? "" : "s"}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="border-b border-[var(--seam)] bg-[var(--bg-inset)] px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-2">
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
                        ? "border-r border-[var(--seam)] bg-[var(--bg-best-tint)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-best)] last:border-r-0"
                        : "border-r border-[var(--seam)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors last:border-r-0 hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]"
                    }
                  >
                    {region.label}
                  </button>
                ))}
              </div>

              <span className="border border-[var(--seam)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums sm:hidden">
                {viewStats.retailers.length} cad.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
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
                        ? "border-r border-[var(--seam)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--accent-best)] last:border-r-0"
                        : "border-r border-[var(--seam)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-muted)] transition-colors last:border-r-0 hover:text-[var(--ink-primary)]"
                    }
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <span className="hidden border border-[var(--seam)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums sm:inline-block">
                {viewStats.retailers.length} cadena(s)
              </span>
            </div>
          </div>

          {presentationOptions.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--seam)] pt-3">
              <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                Presentación:
              </span>
              <button
                type="button"
                onClick={() => setPresentationFilter("all")}
                className={
                  activePresentation === "all"
                    ? "border border-[var(--accent-info)]/40 bg-[var(--bg-info-tint)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent-info)]"
                    : "border border-[var(--seam)] bg-[var(--bg-panel)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }
              >
                Todas
              </button>
              {presentationOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPresentationFilter(opt.key)}
                  className={
                    activePresentation === opt.key
                      ? "border border-[var(--accent-info)]/40 bg-[var(--bg-info-tint)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent-info)]"
                      : "border border-[var(--seam)] bg-[var(--bg-panel)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }
                >
                  {opt.label} ({opt.chainCount})
                </button>
              ))}
            </div>
          )}
        </div>

        <ProductComparisonTable
          retailers={viewStats.retailers}
          activePresentationLabel={activeOption?.label ?? null}
          currencyMode={currencyMode}
          unitMeta={unitMeta}
          expandedChains={expandedChains}
          onToggleChain={toggleChain}
        />

        <ProductHistoryChart
          history={filteredHistory}
          baseUnit={product.baseUnit}
        />
      </div>
    </div>
  );
}
