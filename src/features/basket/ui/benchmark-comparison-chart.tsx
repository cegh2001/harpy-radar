"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BenchmarkDto } from "../infrastructure/benchmark-repository";
import { formatUsd } from "./formatters";

interface BenchmarkComparisonChartProps {
  benchmarks: BenchmarkDto[];
  harpyBasketUsd: number;
  harpyAvgBasketUsd?: number;
  coveredCount: number;
  totalCount: number;
}

export function BenchmarkComparisonChart({
  benchmarks,
  harpyBasketUsd,
  harpyAvgBasketUsd,
  coveredCount,
  totalCount,
}: BenchmarkComparisonChartProps) {
  const byMonth = new Map<
    string,
    {
      period: string;
      cendasUsd?: number;
      ovfUsd?: number;
      harpyUsd?: number;
      harpyAvgUsd?: number;
    }
  >();

  for (const item of benchmarks) {
    const row = byMonth.get(item.periodMonth) ?? { period: item.periodMonth };
    if (item.source === "cendas_fvm") row.cendasUsd = item.basketCostUsd;
    if (item.source === "ovf") row.ovfUsd = item.basketCostUsd;
    byMonth.set(item.periodMonth, row);
  }

  const data = Array.from(byMonth.values()).sort((a, b) =>
    a.period.localeCompare(b.period)
  );

  if (coveredCount > 0) {
    data.push({
      period: "Harpy En Vivo",
      harpyUsd: harpyBasketUsd,
      ...(typeof harpyAvgBasketUsd === "number"
        ? { harpyAvgUsd: harpyAvgBasketUsd }
        : {}),
    });
  }

  return (
    <div className="flex h-full flex-col bg-[var(--bg-panel)] p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
          Referencias Institucionales vs. Canasta Harpy Radar
        </h2>
        <p className="mt-1 max-w-[68ch] text-xs text-[var(--ink-secondary)]">
          Canasta alimentaria mensual de referencia (CENDAS-FVM 60 productos,
          OVF USD) frente a nuestra canasta curada de {totalCount} productos (
          {coveredCount}/{totalCount} cubiertos).
        </p>
      </div>

      <div className="h-80 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center border border-dashed border-[var(--seam)] font-mono text-xs text-[var(--ink-muted)]">
            Aún no hay referencias institucionales cargadas.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#22272e" />
              <XAxis
                dataKey="period"
                stroke="#848e9b"
                fontSize={11}
                tickLine={false}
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
              <Bar
                dataKey="cendasUsd"
                name="CENDAS-FVM (USD)"
                fill="#60a5fa"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="ovfUsd"
                name="OVF (USD)"
                fill="#f59e0b"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="harpyUsd"
                name="Harpy Mínimo (BCV)"
                fill="#34d399"
                radius={[2, 2, 0, 0]}
              />
              <Bar
                dataKey="harpyAvgUsd"
                name="Harpy Promedio (BCV)"
                fill="#a78bfa"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
