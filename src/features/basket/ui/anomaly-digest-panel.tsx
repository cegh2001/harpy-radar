"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import type {
  AnomalyCause,
  DailyAnomalyDigestDto,
} from "@/features/arbitration/domain/arbiter-schemas";
import { formatPct } from "./formatters";

interface AnomalyDigestPanelProps {
  digest: DailyAnomalyDigestDto;
}

const CAUSE_LABELS: Record<AnomalyCause, string> = {
  brand_tier: "Diferencia de gama",
  package_mismatch: "Presentación / empaque",
  retailer_outlier: "Precio atípico",
  mixed: "Múltiples factores",
};

export function AnomalyDigestPanel({ digest }: AnomalyDigestPanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      aria-label="Resumen diario de dispersión de precios"
      className="border-b border-[var(--seam)] bg-[var(--bg-warn-tint)]"
    >
      <div className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0 max-w-[78ch] space-y-0.5">
          <h2 className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--ink-primary)] sm:text-sm">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent-warn)]">
              <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
              Anomalías ({digest.digestDate})
            </span>
            <span className="truncate font-medium text-[var(--ink-primary)]">
              {digest.headline}
            </span>
            <span className="border border-[var(--accent-warn)]/35 bg-[var(--bg-panel)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-warn-soft)] tabular-nums">
              {digest.flaggedProductsCount} prod. · {digest.outlierOffersCount}{" "}
              atípicos
            </span>
          </h2>
          {expanded ? (
            <p className="text-xs leading-relaxed text-[#e5d5bc]">
              {digest.summary}
            </p>
          ) : (
            <p className="hidden truncate text-xs text-[#d6c3a5] sm:block">
              {digest.summary}
            </p>
          )}
        </div>

        {digest.highlights.length > 0 && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex min-h-8 shrink-0 items-center gap-1.5 self-start border border-[var(--accent-warn)]/40 bg-[var(--bg-panel)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent-warn-soft)] transition-colors hover:border-[var(--accent-warn)] hover:text-[var(--ink-primary)] sm:self-center"
          >
            {expanded
              ? "Ocultar hallazgos"
              : `Ver ${digest.highlights.length} hallazgos`}
            {expanded ? (
              <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {expanded && digest.highlights.length > 0 && (
        <div className="grid grid-cols-1 gap-px border-t border-[var(--seam)] bg-[var(--seam)] md:grid-cols-2 xl:grid-cols-3">
          {digest.highlights.map((item) => (
            <div
              key={item.canonicalSlug}
              className="bg-[var(--bg-panel)] px-4 py-3 sm:px-5"
            >
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/products/${item.canonicalSlug}`}
                  className="text-xs font-semibold text-[var(--accent-best)] hover:underline"
                >
                  {item.productName}
                </Link>
                <span className="shrink-0 font-mono text-xs font-semibold text-[var(--accent-warn-soft)] tabular-nums">
                  {formatPct(item.spreadPct)}
                </span>
              </div>
              <div className="mt-1">
                <span className="inline-block border border-[var(--seam)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-secondary)]">
                  {CAUSE_LABELS[item.primaryCause]}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                {item.explanation}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
