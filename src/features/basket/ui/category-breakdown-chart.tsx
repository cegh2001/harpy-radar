"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CategorySubtotal } from "../domain/basket-index";
import { CATEGORY_LABELS, formatUsd } from "./formatters";

interface CategoryBreakdownChartProps {
  categorySubtotals: CategorySubtotal[];
  totalMonthlyUsdBcv: number;
}

interface CategoryChartDatum {
  label: string;
  monthlyUsdBcv: number;
  coveredCount: number;
  totalCount: number;
  sharePct: number;
}

function CategoryTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: CategoryChartDatum }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  return (
    <div className="border border-[var(--seam-strong)] bg-[var(--bg-panel)] px-3 py-2 text-xs text-[var(--ink-primary)]">
      <div className="font-semibold text-[var(--ink-primary)]">
        {datum.label}
      </div>
      <div className="mt-1 font-mono text-[var(--accent-best)] tabular-nums">
        {formatUsd(datum.monthlyUsdBcv)} / mes ({datum.sharePct.toFixed(1)}%)
      </div>
      <div className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
        Cobertura: {datum.coveredCount}/{datum.totalCount} productos
      </div>
    </div>
  );
}

export function CategoryBreakdownChart({
  categorySubtotals,
  totalMonthlyUsdBcv,
}: CategoryBreakdownChartProps) {
  const data: CategoryChartDatum[] = [...categorySubtotals]
    .filter((item) => item.monthlyUsdBcv > 0)
    .sort((a, b) => b.monthlyUsdBcv - a.monthlyUsdBcv)
    .map((item) => ({
      label: CATEGORY_LABELS[item.category],
      monthlyUsdBcv: item.monthlyUsdBcv,
      coveredCount: item.coveredCount,
      totalCount: item.totalCount,
      sharePct:
        totalMonthlyUsdBcv > 0
          ? (item.monthlyUsdBcv / totalMonthlyUsdBcv) * 100
          : 0,
    }));

  return (
    <div className="flex h-full flex-col bg-[var(--bg-panel)] p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
          Peso Mensual por Categoría (USD BCV)
        </h2>
        <p className="mt-1 max-w-[65ch] text-xs text-[var(--ink-secondary)]">
          Distribución del costo mensual estimado según la mejor oferta por
          producto en cada rubro.
        </p>
      </div>

      <div className="h-80 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center border border-dashed border-[var(--seam)] font-mono text-xs text-[var(--ink-muted)]">
            Aún no hay subtotales por categoría disponibles.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#22272e" />
              <XAxis
                type="number"
                stroke="#848e9b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <YAxis
                type="category"
                dataKey="label"
                stroke="#848e9b"
                fontSize={11}
                tickLine={false}
                width={118}
              />
              <Tooltip
                cursor={{ fill: "rgba(55, 63, 73, 0.28)" }}
                content={<CategoryTooltip />}
              />
              <Bar
                dataKey="monthlyUsdBcv"
                name="Subtotal mensual (USD BCV)"
                fill="#34d399"
                radius={[0, 2, 2, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
