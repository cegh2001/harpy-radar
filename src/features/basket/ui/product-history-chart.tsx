"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatUsd } from "./formatters";

interface ProductHistoryPoint {
  observedAt: string;
  retailerSlug: string;
  retailerName: string;
  normalizedUnitPriceUsd: number;
  priceUsdBcv: number;
  priceVes: number;
  inStock: boolean;
}

interface ProductHistoryChartProps {
  history: ProductHistoryPoint[];
  baseUnit: string;
}

interface DailyHistoryDatum {
  date: string;
  minUnitUsd: number;
  avgUnitUsd: number;
}

export function ProductHistoryChart({
  history,
  baseUnit,
}: ProductHistoryChartProps) {
  const byDate = new Map<string, number[]>();

  for (const point of history) {
    const dateKey = point.observedAt.slice(0, 10);
    const list = byDate.get(dateKey) ?? [];
    list.push(point.normalizedUnitPriceUsd);
    byDate.set(dateKey, list);
  }

  const chartData: DailyHistoryDatum[] = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, values]) => {
      const min = Math.min(...values);
      const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
      return {
        date,
        minUnitUsd: Math.round(min * 100) / 100,
        avgUnitUsd: Math.round(avg * 100) / 100,
      };
    });

  return (
    <section className="bg-[var(--bg-panel)] p-5 sm:p-6">
      <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-secondary)]">
        Historial de Precio Unitario Normalizado (30 días · USD BCV /{" "}
        {baseUnit})
      </h2>
      <div className="h-72 w-full">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center border border-dashed border-[var(--seam)] font-mono text-xs text-[var(--ink-muted)]">
            Aún no hay observaciones históricas registradas para este producto.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#22272e" />
              <XAxis
                dataKey="date"
                stroke="#848e9b"
                fontSize={11}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                stroke="#848e9b"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                formatter={(value) =>
                  typeof value === "number"
                    ? formatUsd(value)
                    : String(value ?? "—")
                }
                contentStyle={{
                  backgroundColor: "#14171a",
                  borderColor: "#373f49",
                  borderRadius: "2px",
                  color: "#edf0f4",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", color: "#a1aab5" }} />
              <Line
                type="monotone"
                dataKey="minUnitUsd"
                name={`Mínimo diario (USD / ${baseUnit})`}
                stroke="#34d399"
                strokeWidth={2}
                dot={{ r: 2.5 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="avgUnitUsd"
                name={`Promedio diario (USD / ${baseUnit})`}
                stroke="#60a5fa"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
