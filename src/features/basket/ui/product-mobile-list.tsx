import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProductPriceSummary } from "../domain/basket-index";
import { DispersionMeter } from "./dispersion-meter";
import {
  CATEGORY_LABELS,
  formatUsd,
  formatVes,
  getDisplayUnitMeta,
  type CurrencyDisplayMode,
} from "./formatters";

interface ProductMobileListProps {
  products: ProductPriceSummary[];
  currencyMode: CurrencyDisplayMode;
}

function getUnitNumeric(
  product: ProductPriceSummary,
  currencyMode: CurrencyDisplayMode,
  scale: number,
  kind: "best" | "avg"
): number | null {
  const raw =
    kind === "best"
      ? currencyMode === "ves"
        ? product.cheapestUnitVes
        : currencyMode === "usd_parallel"
          ? product.cheapestUnitUsdParallel
          : product.cheapestUnitUsdBcv
      : currencyMode === "ves"
        ? product.averageUnitVes
        : currencyMode === "usd_parallel"
          ? product.averageUnitUsdParallel
          : product.averageUnitUsdBcv;

  return raw === null ? null : raw * scale;
}

function formatUnit(
  value: number | null,
  currencyMode: CurrencyDisplayMode
): string {
  return currencyMode === "ves" ? formatVes(value) : formatUsd(value);
}

export function ProductMobileList({
  products,
  currencyMode,
}: ProductMobileListProps) {
  return (
    <div className="divide-y divide-[var(--seam)] md:hidden">
      {products.map((product) => {
        const meta = getDisplayUnitMeta(product);
        const bestVal = getUnitNumeric(
          product,
          currencyMode,
          meta.scale,
          "best"
        );
        const avgVal = getUnitNumeric(
          product,
          currencyMode,
          meta.scale,
          "avg"
        );

        return (
          <article
            key={product.slug}
            className="px-4 py-3.5 transition-colors hover:bg-[var(--bg-elevated)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  href={`/products/${product.slug}`}
                  className="text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-best)]"
                >
                  {product.name}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                  <span className="border border-[var(--seam)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]">
                    {CATEGORY_LABELS[product.category]}
                  </span>
                  <span className="font-mono">
                    {meta.monthlyQtyLabel} · {product.retailerCount} cad.
                  </span>
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <div className="font-mono text-base font-bold text-[var(--accent-best)]">
                  {formatUnit(bestVal, currencyMode)}
                  <span className="ml-1 text-[11px] font-normal text-[var(--ink-muted)]">
                    /{meta.unitLabel}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                  Prom. {formatUnit(avgVal, currencyMode)}
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex items-end justify-between gap-3 text-xs">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex min-w-0 items-center gap-1.5 text-[var(--ink-secondary)]">
                  <span className="truncate">
                    {product.cheapestRetailerName ?? "Sin observaciones"}
                  </span>
                  {product.retailerCount > 0 && (
                    <span
                      className={
                        product.inStockAny
                          ? "shrink-0 font-mono text-[11px] text-[var(--accent-best)]"
                          : "shrink-0 font-mono text-[11px] text-[var(--accent-danger)]"
                      }
                    >
                      · {product.inStockAny ? "Disponible" : "Agotado"}
                    </span>
                  )}
                </div>
                <DispersionMeter
                  spreadPct={product.spreadPct}
                  robustSpreadPct={product.robustSpreadPct}
                  outlierCount={product.outlierCount}
                  compact
                />
              </div>

              <Link
                href={`/products/${product.slug}`}
                className="inline-flex min-h-9 shrink-0 items-center gap-1 border border-[var(--seam-strong)] bg-[var(--bg-inset)] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--ink-primary)] hover:border-[var(--accent-best)] hover:text-[var(--accent-best)]"
              >
                Comparar
                <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
