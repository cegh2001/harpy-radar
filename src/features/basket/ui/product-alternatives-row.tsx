"use client";

import { ExternalLink } from "lucide-react";
import type { RetailerOfferOption } from "../domain/basket-index";
import {
  formatPackageSizeLabel,
  formatRelativeIso,
  type CurrencyDisplayMode,
} from "./formatters";
import {
  formatComparisonPackageValue,
  formatComparisonUnitValue,
} from "./product-comparison-helpers";

interface ProductAlternativesRowProps {
  retailerName: string;
  alternatives: RetailerOfferOption[];
  currencyMode: CurrencyDisplayMode;
  displayScale?: number;
  displayUnitLabel?: string;
}

export function ProductAlternativesRow({
  retailerName,
  alternatives,
  currencyMode,
  displayScale = 1,
  displayUnitLabel,
}: ProductAlternativesRowProps) {
  return (
    <tr className="bg-[var(--bg-inset)]">
      <td colSpan={8} className="px-4 py-3 sm:px-6">
        <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Otras opciones comparables en {retailerName}
        </div>
        <div className="divide-y divide-[var(--seam-subtle)] border border-[var(--seam)] bg-[var(--bg-panel)]">
          {alternatives.map((alt) => (
            <div
              key={`${alt.externalSku ?? alt.rawTitle}-${alt.packageSize}`}
              className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 text-xs"
            >
              <div className="flex min-w-[220px] flex-1 items-center gap-1.5 text-[var(--ink-primary)]">
                <span>{alt.rawTitle}</span>
                {alt.productUrl && (
                  <a
                    href={alt.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--ink-muted)] hover:text-[var(--accent-best)]"
                    aria-label={`Abrir ${alt.rawTitle} en ${retailerName}`}
                  >
                    <ExternalLink aria-hidden="true" className="h-3 w-3" />
                  </a>
                )}
              </div>
              <div className="flex items-center gap-4 font-mono tabular-nums text-[var(--ink-secondary)]">
                <span
                  className={
                    alt.inStock
                      ? "text-[var(--accent-best)]"
                      : "text-[var(--accent-danger)]"
                  }
                >
                  {alt.inStock ? "Disponible" : "Agotado"}
                </span>
                <span>
                  {formatPackageSizeLabel(alt.packageSize, alt.packageUnit)}
                </span>
                <span>
                  {formatComparisonPackageValue(
                    alt.priceUsdBcv,
                    alt.priceVes,
                    alt.priceUsdParallel,
                    currencyMode
                  )}
                </span>
                <span className="font-semibold text-[var(--ink-primary)]">
                  {formatComparisonUnitValue(
                    alt.normalizedUnitPriceUsd,
                    alt.priceVes / alt.packageSize,
                    alt.priceUsdParallel !== null
                      ? alt.priceUsdParallel / alt.packageSize
                      : null,
                    currencyMode,
                    displayScale
                  )}{" "}
                  / {displayUnitLabel ?? alt.packageUnit}
                </span>
                <span className="text-[var(--ink-muted)]">
                  {formatRelativeIso(alt.observedAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </td>
    </tr>
  );
}
