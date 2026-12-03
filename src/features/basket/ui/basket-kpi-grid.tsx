import type { BasketIndexSummary } from "../domain/basket-index";
import type { RetailerStatusDto } from "../application/get-dashboard-snapshot";
import { formatPct, formatUsd, formatVes } from "./formatters";

interface BasketKpiGridProps {
  basket: BasketIndexSummary;
  retailers: RetailerStatusDto[];
}

export function BasketKpiGrid({ basket, retailers }: BasketKpiGridProps) {
  const activeRetailers = retailers.filter((r) => r.enabled);
  const activeRetailersSummary =
    activeRetailers.length > 0
      ? activeRetailers.map((r) => r.name).join(" · ")
      : "Sin comercios activos";

  const hasCovered = basket.coveredProductsCount > 0;
  const savingsUsd =
    hasCovered &&
    basket.estimatedMonthlyBasketAvgUsdBcv > basket.estimatedMonthlyBasketUsdBcv
      ? basket.estimatedMonthlyBasketAvgUsdBcv -
        basket.estimatedMonthlyBasketUsdBcv
      : null;
  const savingsPct =
    savingsUsd !== null && basket.estimatedMonthlyBasketAvgUsdBcv > 0
      ? (savingsUsd / basket.estimatedMonthlyBasketAvgUsdBcv) * 100
      : null;

  return (
    <section
      aria-label="Resumen de métricas de la canasta"
      className="grid grid-cols-1 divide-y divide-[var(--seam)] border-b border-[var(--seam)] bg-[var(--bg-panel)] lg:grid-cols-[1.65fr_1fr_1fr] lg:divide-x lg:divide-y-0"
    >
      <div className="px-4 py-2.5 sm:px-6 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)] sm:text-[11px]">
            Canasta Mensual Óptima (BCV)
          </span>
          {savingsUsd !== null && savingsPct !== null && (
            <span className="border border-[var(--accent-best)]/30 bg-[var(--bg-best-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-best)] tabular-nums sm:px-2 sm:text-[11px]">
              Ahorro: -{formatUsd(savingsUsd)} (-{savingsPct.toFixed(1)}%)
            </span>
          )}
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 sm:mt-2 sm:gap-x-4">
          <div className="font-mono text-2xl font-bold tracking-tight text-[var(--accent-best)] tabular-nums sm:text-4xl">
            {hasCovered ? formatUsd(basket.estimatedMonthlyBasketUsdBcv) : "—"}
          </div>
          {hasCovered && (
            <span className="font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums sm:text-xs">
              {formatVes(basket.estimatedMonthlyBasketVes)}
            </span>
          )}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums sm:mt-2 sm:gap-x-2.5 sm:text-xs">
          {hasCovered ? (
            <>
              <span>
                Prom.{" "}
                <strong className="font-semibold text-[var(--ink-secondary)]">
                  {formatUsd(basket.estimatedMonthlyBasketAvgUsdBcv)}
                </strong>
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline">
                Mediana{" "}
                <strong className="font-semibold text-[var(--ink-secondary)]">
                  {formatUsd(basket.estimatedMonthlyBasketMedianUsdBcv)}
                </strong>
              </span>
              {basket.outlierOffersCount > 0 &&
                basket.estimatedMonthlyBasketRobustUsdBcv !==
                  basket.estimatedMonthlyBasketUsdBcv && (
                  <span className="hidden text-[var(--accent-warn-soft)] sm:inline">
                    · Sin atípicos{" "}
                    {formatUsd(basket.estimatedMonthlyBasketRobustUsdBcv)}
                  </span>
                )}
              {basket.estimatedMonthlyBasketUsdParallel !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--accent-warn)]">
                    {formatUsd(basket.estimatedMonthlyBasketUsdParallel)}{" "}
                    paralelo
                  </span>
                </>
              )}
            </>
          ) : (
            <span>Ejecuta el worker para ingerir precios diarios</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-[var(--seam)] lg:contents">
        <div className="flex flex-col justify-center px-4 py-2 sm:px-6 sm:py-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)] sm:text-[11px]">
            Vs. Referencia
          </span>
          <div
            className={
              basket.benchmarkDeltaPct !== null && basket.benchmarkDeltaPct < 0
                ? "mt-0.5 font-mono text-lg font-bold text-[var(--accent-best)] tabular-nums sm:mt-2 sm:text-3xl"
                : "mt-0.5 font-mono text-lg font-bold text-[var(--ink-primary)] tabular-nums sm:mt-2 sm:text-3xl"
            }
          >
            {formatPct(basket.benchmarkDeltaPct)}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--ink-secondary)] sm:mt-1 sm:text-xs">
            {basket.benchmarkReferenceLabel
              ? `vs. ${basket.benchmarkReferenceLabel}`
              : "Esperando datos"}
          </p>
        </div>

        <div className="flex flex-col justify-center px-4 py-2 sm:px-6 sm:py-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)] sm:text-[11px]">
            Cobertura
          </span>
          <div className="mt-0.5 flex items-baseline gap-2 sm:mt-2">
            <span className="font-mono text-lg font-bold text-[var(--ink-primary)] tabular-nums sm:text-3xl">
              {basket.coveredProductsCount} / {basket.totalProductsCount}
            </span>
            <span className="font-mono text-[10px] text-[var(--accent-info)] tabular-nums sm:text-xs">
              {basket.coveragePct.toFixed(0)}%
            </span>
          </div>
          <p
            className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)] sm:mt-1 sm:text-xs"
            title={activeRetailersSummary}
          >
            {activeRetailers.length}/{retailers.length} cadenas:{" "}
            {activeRetailersSummary}
          </p>
        </div>
      </div>
    </section>
  );
}
