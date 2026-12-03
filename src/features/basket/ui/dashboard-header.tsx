import type { DashboardSnapshot } from "../application/get-dashboard-snapshot";
import { formatPct, formatRelativeIso, formatVes } from "./formatters";

interface DashboardHeaderProps {
  rates: DashboardSnapshot["rates"];
  generatedAt: string;
}

const RATE_SOURCE_LABELS: Record<string, string> = {
  bcv_official: "BCV oficial",
  dolarapi_official: "DolarAPI (BCV)",
  dolarapi_parallel: "DolarAPI",
};

function formatRateSource(source: string | undefined, fallback: string): string {
  if (!source) return fallback;
  return RATE_SOURCE_LABELS[source] ?? source;
}

function HarpyMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-[var(--accent-best)]"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.45"
      />
      <circle
        cx="12"
        cy="12"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M12 12L17 7M12 12H19.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function DashboardHeader({ rates, generatedAt }: DashboardHeaderProps) {
  return (
    <header className="graphite-dot-matrix border-b border-[var(--seam)] bg-[var(--bg-inset)]">
      <div className="flex flex-col gap-2.5 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2.5">
            <HarpyMark />
            <h1 className="text-lg font-extrabold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-2xl">
              Harpy Radar
            </h1>
          </div>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--ink-secondary)] sm:text-xs">
            <span className="hidden sm:inline">
              Monitor de canasta básica normalizada ($/kg, $/L, $/u)
            </span>
            <span className="sm:hidden">Canasta básica ($/kg, $/L, $/u)</span>
            <span aria-hidden="true" className="text-[var(--seam-strong)]">
              |
            </span>
            <span className="font-mono text-[10px] text-[var(--ink-muted)] sm:text-[11px]">
              La Guaira · Caracas · {formatRelativeIso(generatedAt)}
            </span>
          </p>
        </div>

        <div
          aria-label="Referencias cambiarias"
          className="grid grid-cols-4 border border-[var(--seam)] bg-[var(--bg-panel)]"
        >
          <div className="border-r border-[var(--seam)] px-2 py-1.5 sm:px-3.5 sm:py-2">
            <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)] sm:text-[10px] sm:tracking-[0.08em]">
              BCV USD
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-[var(--accent-best)] tabular-nums sm:text-base">
              {rates.official ? formatVes(rates.official.usdRate) : "—"}
            </div>
            <div className="hidden font-mono text-[10px] text-[var(--ink-muted)] sm:block">
              {rates.official ? rates.official.rateDate : "En espera"}
            </div>
          </div>

          <div className="border-r border-[var(--seam)] px-2 py-1.5 sm:px-3.5 sm:py-2">
            <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)] sm:text-[10px] sm:tracking-[0.08em]">
              BCV EUR
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-[var(--ink-primary)] tabular-nums sm:text-base">
              {rates.official?.eurRate
                ? formatVes(rates.official.eurRate)
                : "—"}
            </div>
            <div className="hidden font-mono text-[10px] text-[var(--ink-muted)] sm:block">
              {formatRateSource(rates.official?.source, "BCV oficial")}
            </div>
          </div>

          <div className="border-r border-[var(--seam)] px-2 py-1.5 sm:px-3.5 sm:py-2">
            <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)] sm:text-[10px] sm:tracking-[0.08em]">
              Paralelo
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-[var(--accent-warn)] tabular-nums sm:text-base">
              {rates.parallel ? formatVes(rates.parallel.usdRate) : "—"}
            </div>
            <div className="hidden font-mono text-[10px] text-[var(--ink-muted)] sm:block">
              {rates.parallel ? rates.parallel.rateDate : "DolarAPI"}
            </div>
          </div>

          <div className="px-2 py-1.5 sm:px-3.5 sm:py-2">
            <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)] sm:text-[10px] sm:tracking-[0.08em]">
              Brecha
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-[var(--accent-warn-soft)] tabular-nums sm:text-base">
              {formatPct(rates.gapPct)}
            </div>
            <div className="hidden font-mono text-[10px] text-[var(--ink-muted)] sm:block">
              Paralelo vs. BCV
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
