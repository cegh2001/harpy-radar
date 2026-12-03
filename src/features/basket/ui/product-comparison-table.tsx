"use client";

import { Fragment } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleSlash,
  ExternalLink,
} from "lucide-react";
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
import { ProductAlternativesRow } from "./product-alternatives-row";
import { ProductComparisonMobile } from "./product-comparison-mobile";
import {
  formatComparisonPackageValue,
  formatComparisonUnitValue,
} from "./product-comparison-helpers";

const TIER_LABELS: Record<ProductTier, string> = {
  basic: "Básico",
  standard: "Estándar",
  premium_imported: "Premium / Importado",
};

interface ProductComparisonTableProps {
  retailers: RetailerPriceBreakdown[];
  activePresentationLabel: string | null;
  currencyMode: CurrencyDisplayMode;
  unitMeta: DisplayUnitMeta;
  expandedChains: Record<string, boolean>;
  onToggleChain: (retailerSlug: string) => void;
}

export function ProductComparisonTable({
  retailers,
  activePresentationLabel,
  currencyMode,
  unitMeta,
  expandedChains,
  onToggleChain,
}: ProductComparisonTableProps) {
  return (
    <section className="border-b border-[var(--seam)] bg-[var(--bg-panel)]">
      <div className="border-b border-[var(--seam)] bg-[var(--bg-inset)] px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-secondary)] sm:px-6">
        Comparación por cadena
        {activePresentationLabel
          ? ` · Presentación ${activePresentationLabel}`
          : ""}
      </div>
      {retailers.length === 0 ? (
        <div className="px-4 py-8 text-sm text-[var(--ink-muted)] sm:px-6">
          Aún no hay observaciones registradas para este filtro.
        </div>
      ) : (
        <>
          <ProductComparisonMobile
            retailers={retailers}
            currencyMode={currencyMode}
            unitMeta={unitMeta}
            expandedChains={expandedChains}
            onToggleChain={onToggleChain}
          />
          <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-[var(--seam)] text-left text-sm">
            <thead className="bg-[var(--bg-inset)] font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-3 sm:pl-6">Cadena</th>
                <th className="px-3 py-3">Producto detectado</th>
                <th className="px-3 py-3 text-center">Estado</th>
                <th className="px-3 py-3 text-right">Presentación</th>
                <th className="px-3 py-3 text-right">Precio empaque</th>
                <th className="px-3 py-3 text-right">Unitario</th>
                <th className="px-3 py-3 text-right">vs. Mejor</th>
                <th className="px-4 py-3 text-right sm:pr-6">Observado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--seam-subtle)]">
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
                  <Fragment key={obs.retailerSlug}>
                    <tr className="transition-colors hover:bg-[var(--bg-elevated)]">
                      <td className="px-4 py-3 sm:pl-6">
                        <div className="font-semibold text-[var(--ink-primary)]">
                          {obs.retailerName}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                          {obs.region}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[var(--ink-primary)]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{obs.rawTitle}</span>
                          {obs.productTier && (
                            <span
                              title={obs.arbitrationReason ?? undefined}
                              className="border border-[var(--accent-info)]/35 bg-[var(--bg-info-tint)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-info)]"
                            >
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
                                  ? "border border-[var(--accent-danger)]/40 bg-[var(--bg-danger-tint)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-danger)]"
                                  : "border border-[var(--accent-warn)]/40 bg-[var(--bg-warn-tint)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-warn-soft)]"
                              }
                            >
                              {obs.outlierStatus === "low_outlier"
                                ? "Atípico bajo"
                                : "Atípico alto"}
                            </span>
                          )}
                          {obs.productUrl && (
                            <a
                              href={obs.productUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="shrink-0 text-[var(--ink-muted)] hover:text-[var(--accent-best)]"
                              aria-label={`Abrir ficha en ${obs.retailerName}`}
                            >
                              <ExternalLink
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                            </a>
                          )}
                        </div>
                        {hasAlts && (
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => onToggleChain(obs.retailerSlug)}
                            className="mt-1.5 inline-flex items-center gap-1 border border-[var(--seam)] bg-[var(--bg-inset)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-best)] hover:text-[var(--accent-best)]"
                          >
                            Mejor de {obs.matchedSkuCount} opciones
                            {isExpanded ? (
                              <ChevronUp
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                            ) : (
                              <ChevronDown
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                            )}
                          </button>
                        )}
                      </td>
                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        {obs.inStock ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--accent-best)]">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                            Disponible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--accent-danger)]">
                            <CircleSlash
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                            Agotado
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-[var(--ink-secondary)] tabular-nums whitespace-nowrap">
                        {formatPackageSizeLabel(
                          obs.packageSize,
                          obs.packageUnit
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-[var(--ink-primary)] tabular-nums whitespace-nowrap">
                        <div>{pkgVal}</div>
                        {currencyMode !== "ves" && (
                          <div className="text-[11px] text-[var(--ink-muted)]">
                            {formatVes(obs.priceVes)}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-bold text-[var(--accent-best)]">
                          {unitVal} / {unitMeta.unitLabel}
                        </div>
                        {unitMeta.isScaledDisplay && (
                          <div className="text-[11px] text-[var(--ink-muted)]">
                            {formatComparisonUnitValue(
                              obs.normalizedUnitPriceUsd,
                              unitVes,
                              unitParallel,
                              currencyMode,
                              1
                            )}{" "}
                            / {obs.packageUnit}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {obs.deltaVsCheapestPct === null ? (
                          <span className="text-xs text-[var(--ink-muted)]">
                            —
                          </span>
                        ) : obs.deltaVsCheapestPct <= 0.01 ? (
                          <span className="border border-[var(--accent-best)]/35 bg-[var(--bg-best-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-best)]">
                            Mejor precio
                          </span>
                        ) : (
                          <span className="border border-[var(--accent-warn)]/35 bg-[var(--bg-warn-tint)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-warn-soft)]">
                            {formatPct(obs.deltaVsCheapestPct)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-[var(--ink-muted)] whitespace-nowrap sm:pr-6">
                        {formatRelativeIso(obs.observedAt)}
                      </td>
                    </tr>
                    {isExpanded && hasAlts && (
                      <ProductAlternativesRow
                        retailerName={obs.retailerName}
                        alternatives={obs.alternatives}
                        currencyMode={currencyMode}
                        displayScale={unitMeta.scale}
                        displayUnitLabel={unitMeta.unitLabel}
                      />
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          </div>
        </>
      )}
    </section>
  );
}
