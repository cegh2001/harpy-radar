"use client";

import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import type { ProductTier } from "@/features/arbitration/domain/arbiter-schemas";
import type { RetailerPriceBreakdown } from "../domain/basket-index";
import {
  formatPackageSizeLabel,
  formatPct,
  formatRelativeIso,
  formatVes,
  type CurrencyDisplayMode,
  type DisplayUnitMeta,
} from "./formatters";
import {
  formatComparisonPackageValue,
  formatComparisonUnitValue,
} from "./product-comparison-helpers";

const TIER_LABELS: Record<ProductTier, string> = {
  basic: "Básico",
  standard: "Estándar",
  premium_imported: "Premium / Importado",
};

interface ProductComparisonMobileProps {
  retailers: RetailerPriceBreakdown[];
  currencyMode: CurrencyDisplayMode;
  unitMeta: DisplayUnitMeta;
  expandedChains: Record<string, boolean>;
  onToggleChain: (retailerSlug: string) => void;
}

export function ProductComparisonMobile({
  retailers,
  currencyMode,
  unitMeta,
  expandedChains,
  onToggleChain,
}: ProductComparisonMobileProps) {
  return (
    <div className="divide-y divide-[var(--seam)] md:hidden">
      {retailers.map((obs) => {
        const isExpanded = Boolean(expandedChains[obs.retailerSlug]);
        const hasAlts = obs.alternatives.length > 0;
        const unitVes = obs.priceVes / obs.packageSize;
        const unitParallel =
          obs.priceUsdParallel !== null
            ? obs.priceUsdParallel / obs.packageSize
            : null;
        const unitVal = formatComparisonUnitValue(
          obs.normalizedUnitPriceUsd,
          unitVes,
          unitParallel,
          currencyMode,
          unitMeta.scale
        );
        const pkgVal = formatComparisonPackageValue(
          obs.priceUsdBcv,
          obs.priceVes,
          obs.priceUsdParallel,
          currencyMode
        );

        return (
          <article key={obs.retailerSlug} className="px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-[var(--ink-primary)]">
                  {obs.retailerName}
                </div>
                <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                  {obs.region} · {formatRelativeIso(obs.observedAt)}
                </div>
              </div>
              <div className="shrink-0 text-right font-mono tabular-nums">
                <div className="text-base font-bold text-[var(--accent-best)]">
                  {unitVal} / {unitMeta.unitLabel}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  {pkgVal} · {formatPackageSizeLabel(obs.packageSize, obs.packageUnit)}
                </div>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
              <span>{obs.rawTitle}</span>
              {obs.productUrl && (
                <a
                  href={obs.productUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--ink-muted)] hover:text-[var(--accent-best)]"
                  aria-label={`Abrir ficha en ${obs.retailerName}`}
                >
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                <span
                  className={
                    obs.inStock
                      ? "text-[var(--accent-best)]"
                      : "text-[var(--accent-danger)]"
                  }
                >
                  {obs.inStock ? "Disponible" : "Agotado"}
                </span>
                {obs.deltaVsCheapestPct !== null && (
                  <span
                    className={
                      obs.deltaVsCheapestPct <= 0.01
                        ? "border border-[var(--accent-best)]/35 bg-[var(--bg-best-tint)] px-1.5 py-0.5 font-semibold text-[var(--accent-best)]"
                        : "border border-[var(--accent-warn)]/35 bg-[var(--bg-warn-tint)] px-1.5 py-0.5 text-[var(--accent-warn-soft)]"
                    }
                  >
                    {obs.deltaVsCheapestPct <= 0.01
                      ? "Mejor precio"
                      : formatPct(obs.deltaVsCheapestPct)}
                  </span>
                )}
                {obs.productTier && (
                  <span className="border border-[var(--accent-info)]/35 bg-[var(--bg-info-tint)] px-1.5 py-0.5 text-[var(--accent-info)]">
                    {TIER_LABELS[obs.productTier]}
                  </span>
                )}
                {obs.outlierStatus !== "normal" && (
                  <span
                    title={
                      obs.deviationFromMedianPct !== null
                        ? `${formatPct(obs.deviationFromMedianPct)} vs. mediana`
                        : undefined
                    }
                    className={
                      obs.outlierStatus === "low_outlier"
                        ? "border border-[var(--accent-danger)]/40 bg-[var(--bg-danger-tint)] px-1.5 py-0.5 font-medium text-[var(--accent-danger)]"
                        : "border border-[var(--accent-warn)]/40 bg-[var(--bg-warn-tint)] px-1.5 py-0.5 font-medium text-[var(--accent-warn-soft)]"
                    }
                  >
                    {obs.outlierStatus === "low_outlier"
                      ? "Atípico bajo"
                      : "Atípico alto"}
                  </span>
                )}
              </div>

              {currencyMode !== "ves" && (
                <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                  {formatVes(obs.priceVes)}
                </span>
              )}
            </div>

            {hasAlts && (
              <div className="mt-2.5">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => onToggleChain(obs.retailerSlug)}
                  className="inline-flex items-center gap-1 border border-[var(--seam)] bg-[var(--bg-inset)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--ink-secondary)]"
                >
                  Mejor de {obs.matchedSkuCount} opciones
                  {isExpanded ? (
                    <ChevronUp aria-hidden="true" className="h-3 w-3" />
                  ) : (
                    <ChevronDown aria-hidden="true" className="h-3 w-3" />
                  )}
                </button>
                {isExpanded && (
                  <div className="mt-2 divide-y divide-[var(--seam-subtle)] border border-[var(--seam)] bg-[var(--bg-inset)]">
                    {obs.alternatives.map((alt) => (
                      <div
                        key={`${alt.externalSku ?? alt.rawTitle}-${alt.packageSize}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <span className="min-w-0 truncate text-[var(--ink-primary)]">
                          {alt.rawTitle}
                        </span>
                        <span className="shrink-0 font-mono text-[var(--accent-best)] tabular-nums">
                          {formatComparisonUnitValue(
                            alt.normalizedUnitPriceUsd,
                            alt.priceVes / alt.packageSize,
                            alt.priceUsdParallel !== null
                              ? alt.priceUsdParallel / alt.packageSize
                              : null,
                            currencyMode,
                            unitMeta.scale
                          )}{" "}
                          /{unitMeta.unitLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
