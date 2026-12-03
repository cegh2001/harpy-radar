import { formatPct } from "./formatters";

interface DispersionMeterProps {
  spreadPct: number | null;
  robustSpreadPct: number | null;
  outlierCount: number;
  compact?: boolean;
}

export function DispersionMeter({
  spreadPct,
  robustSpreadPct,
  outlierCount,
  compact = false,
}: DispersionMeterProps) {
  const effectiveSpread = outlierCount > 0 ? (robustSpreadPct ?? spreadPct) : spreadPct;

  if (effectiveSpread === null) {
    return (
      <span className="font-mono text-xs text-[var(--ink-muted)]">—</span>
    );
  }

  const isCritical = outlierCount > 0 || effectiveSpread >= 75;
  const isElevated = !isCritical && effectiveSpread >= 40;
  const barWidthPct = Math.min(100, Math.max(8, Math.abs(effectiveSpread)));

  const valueTone = isCritical
    ? "text-[var(--accent-danger)]"
    : isElevated
      ? "text-[var(--accent-warn-soft)]"
      : "text-[var(--ink-secondary)]";

  const fillTone = isCritical
    ? "bg-[var(--accent-danger)]"
    : isElevated
      ? "bg-[var(--accent-warn)]"
      : "bg-[var(--accent-best)]";

  return (
    <div
      className={
        compact
          ? "inline-flex flex-col items-start gap-0.5"
          : "inline-flex flex-col items-end gap-1"
      }
    >
      <div className="flex items-center gap-2">
        <div
          aria-hidden="true"
          className="relative h-1.5 w-14 overflow-hidden bg-[var(--seam)]"
        >
          <div
            className={`h-full ${fillTone}`}
            style={{ width: `${barWidthPct}%` }}
          />
        </div>
        <span
          className={`font-mono text-xs font-semibold tabular-nums ${valueTone}`}
        >
          {formatPct(effectiveSpread)}
        </span>
      </div>
      {outlierCount > 0 && (
        <div className="font-mono text-[10px] text-[var(--accent-warn)] tabular-nums">
          Bruta {formatPct(spreadPct)} · {outlierCount} atípico
          {outlierCount === 1 ? "" : "s"}
        </div>
      )}
    </div>
  );
}
