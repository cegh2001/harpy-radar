"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  ArrowUpRight,
  CheckCircle2,
  CircleSlash,
} from "lucide-react";
import type { ProductPriceSummary } from "../domain/basket-index";
import { DispersionMeter } from "./dispersion-meter";
import {
  CATEGORY_LABELS,
  formatUsd,
  formatVes,
  getDisplayUnitMeta,
  type CurrencyDisplayMode,
} from "./formatters";
import { ProductMobileList } from "./product-mobile-list";

interface ProductPriceTableProps {
  products: ProductPriceSummary[];
  currencyMode: CurrencyDisplayMode;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

type SortKey = "default" | "name" | "bestUnit" | "avgUnit" | "spread";
type SortDir = "asc" | "desc";

function getUnitNumericValue(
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

function formatPriceByMode(
  value: number | null,
  currencyMode: CurrencyDisplayMode
): string {
  return currencyMode === "ves" ? formatVes(value) : formatUsd(value);
}

export function ProductPriceTable({
  products,
  currencyMode,
  hasActiveFilters = false,
  onResetFilters,
}: ProductPriceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("default");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function handleSort(nextKey: Exclude<SortKey, "default">) {
    if (sortKey !== nextKey) {
      setSortKey(nextKey);
      setSortDir(nextKey === "spread" ? "desc" : "asc");
      return;
    }
    if (sortDir === "asc") {
      setSortDir("desc");
      return;
    }
    setSortKey("default");
    setSortDir("asc");
  }

  const sortedProducts = useMemo(() => {
    if (sortKey === "default") return products;

    const factor = sortDir === "asc" ? 1 : -1;
    return [...products].sort((a, b) => {
      if (sortKey === "name") {
        return a.name.localeCompare(b.name, "es") * factor;
      }

      const metaA = getDisplayUnitMeta(a);
      const metaB = getDisplayUnitMeta(b);

      const valA =
        sortKey === "bestUnit"
          ? getUnitNumericValue(a, currencyMode, metaA.scale, "best")
          : sortKey === "avgUnit"
            ? getUnitNumericValue(a, currencyMode, metaA.scale, "avg")
            : a.outlierCount > 0
              ? (a.robustSpreadPct ?? a.spreadPct)
              : a.spreadPct;

      const valB =
        sortKey === "bestUnit"
          ? getUnitNumericValue(b, currencyMode, metaB.scale, "best")
          : sortKey === "avgUnit"
            ? getUnitNumericValue(b, currencyMode, metaB.scale, "avg")
            : b.outlierCount > 0
              ? (b.robustSpreadPct ?? b.spreadPct)
              : b.spreadPct;

      if (valA === null && valB === null) return 0;
      if (valA === null) return 1;
      if (valB === null) return -1;
      return (valA - valB) * factor;
    });
  }, [products, sortKey, sortDir, currencyMode]);

  if (sortedProducts.length === 0) {
    return (
      <div className="bg-[var(--bg-panel)] px-6 py-12 text-center">
        <p className="text-sm font-medium text-[var(--ink-primary)]">
          Ningún producto de la canasta coincide con este filtro.
        </p>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Prueba otra región, cambia la categoría o limpia el término de
          búsqueda.
        </p>
        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center border border-[var(--seam-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-best)] transition-colors hover:border-[var(--accent-best)]"
          >
            Restablecer filtros
          </button>
        )}
      </div>
    );
  }

  function renderSortButton(
    key: Exclude<SortKey, "default">,
    label: string,
    alignRight = false
  ) {
    const active = sortKey === key;
    return (
      <button
        type="button"
        onClick={() => handleSort(key)}
        className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors hover:text-[var(--ink-primary)] ${
          alignRight ? "justify-end" : ""
        } ${active ? "text-[var(--accent-best)]" : "text-[var(--ink-muted)]"}`}
      >
        <span>{label}</span>
        <ArrowDownUp aria-hidden="true" className="h-3 w-3 opacity-75" />
      </button>
    );
  }

  return (
    <div className="bg-[var(--bg-panel)]">
      <ProductMobileList
        products={sortedProducts}
        currencyMode={currencyMode}
      />

      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-[var(--seam)] text-left text-sm">
          <thead className="bg-[var(--bg-inset)] font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            <tr>
              <th
                className="px-4 py-3 font-semibold sm:pl-6"
                aria-sort={
                  sortKey === "name"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                {renderSortButton("name", "Producto")}
              </th>
              <th className="px-3 py-3 font-semibold">Categoría</th>
              <th
                className="px-3 py-3 text-right font-semibold"
                aria-sort={
                  sortKey === "bestUnit"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                {renderSortButton("bestUnit", "Mejor unit.", true)}
              </th>
              <th
                className="px-3 py-3 text-right font-semibold"
                aria-sort={
                  sortKey === "avgUnit"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                {renderSortButton("avgUnit", "Promedio", true)}
              </th>
              <th className="px-3 py-3 text-right font-semibold">
                Cant. mes
              </th>
              <th className="px-3 py-3 font-semibold">Mejor cadena</th>
              <th
                className="px-3 py-3 text-right font-semibold"
                aria-sort={
                  sortKey === "spread"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                {renderSortButton("spread", "Dispersión", true)}
              </th>
              <th className="px-3 py-3 text-center font-semibold">Estado</th>
              <th className="px-4 py-3 text-right font-semibold sm:pr-6">
                Detalle
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--seam-subtle)]">
            {sortedProducts.map((product) => {
              const meta = getDisplayUnitMeta(product);
              const bestVal = getUnitNumericValue(
                product,
                currencyMode,
                meta.scale,
                "best"
              );
              const avgVal = getUnitNumericValue(
                product,
                currencyMode,
                meta.scale,
                "avg"
              );

              return (
                <tr
                  key={product.slug}
                  className="transition-colors hover:bg-[var(--bg-elevated)]"
                >
                  <td className="px-4 py-3 sm:pl-6">
                    <Link
                      href={`/products/${product.slug}`}
                      className="font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-best)] lg:whitespace-nowrap"
                    >
                      {product.name}
                    </Link>
                    <div className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                      {meta.isScaledDisplay
                        ? `Ref: ${meta.referenceLabel}`
                        : `Base: ${product.baseUnit}`}{" "}
                      · {product.retailerCount} cadena(s)
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs">
                    <span className="inline-block whitespace-nowrap border border-[var(--seam)] bg-[var(--bg-inset)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                      {CATEGORY_LABELS[product.category]}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-bold text-[var(--accent-best)] tabular-nums whitespace-nowrap">
                    {formatPriceByMode(bestVal, currencyMode)}
                    <span className="ml-1 text-[11px] font-normal text-[var(--ink-muted)]">
                      /{meta.unitLabel}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-medium text-[var(--ink-secondary)] tabular-nums whitespace-nowrap">
                    {formatPriceByMode(avgVal, currencyMode)}
                    <span className="ml-1 text-[11px] font-normal text-[var(--ink-muted)]">
                      /{meta.unitLabel}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs text-[var(--ink-secondary)] tabular-nums whitespace-nowrap">
                    {meta.monthlyQtyLabel}
                  </td>
                  <td className="px-3 py-3 text-sm text-[var(--ink-primary)] lg:whitespace-nowrap">
                    {product.cheapestRetailerName ?? (
                      <span className="text-xs text-[var(--ink-muted)]">
                        Sin observaciones
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <DispersionMeter
                      spreadPct={product.spreadPct}
                      robustSpreadPct={product.robustSpreadPct}
                      outlierCount={product.outlierCount}
                    />
                  </td>
                  <td className="px-3 py-3 text-center whitespace-nowrap">
                    {product.retailerCount === 0 ? (
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        —
                      </span>
                    ) : product.inStockAny ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-best)]">
                        <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
                        Disponible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-danger)]">
                        <CircleSlash aria-hidden="true" className="h-3 w-3" />
                        Agotado
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap sm:pr-6">
                    <Link
                      href={`/products/${product.slug}`}
                      className="inline-flex items-center gap-1 border border-[var(--seam-strong)] bg-[var(--bg-inset)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-best)] hover:text-[var(--accent-best)]"
                    >
                      Comparar
                      <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
