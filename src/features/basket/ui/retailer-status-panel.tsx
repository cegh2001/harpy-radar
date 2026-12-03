import { Activity, Clock, Cpu, Store } from "lucide-react";
import type {
  RetailerStatusDto,
  WorkerHeartbeatDto,
} from "../application/get-dashboard-snapshot";
import {
  formatRelativeIso,
  JOB_DISPLAY_NAMES,
  JOB_STATUS_LABELS,
  RETAILER_STATUS_LABELS,
} from "./formatters";

interface RetailerStatusPanelProps {
  retailers: RetailerStatusDto[];
  heartbeats: WorkerHeartbeatDto[];
}

export function RetailerStatusPanel({
  retailers,
  heartbeats,
}: RetailerStatusPanelProps) {
  const enabledRetailers = retailers.filter((r) => r.enabled);
  const activeRegions = Array.from(
    new Set(enabledRetailers.map((r) => r.primaryRegion))
  );

  const healthyJobsCount = heartbeats.filter(
    (hb) =>
      hb.lastCycleStatus === "completed" ||
      hb.lastCycleStatus === "ready" ||
      hb.isExecuting
  ).length;
  const alertJobsCount = heartbeats.filter(
    (hb) =>
      !hb.isExecuting &&
      (hb.lastCycleStatus === "partial" || hb.lastCycleStatus === "failed")
  ).length;
  const totalCycles = heartbeats.reduce((sum, hb) => sum + hb.cycleCount, 0);

  const latestCycleIso =
    heartbeats
      .map((hb) => hb.lastCycleAt)
      .filter((iso): iso is string => Boolean(iso))
      .sort((a, b) => b.localeCompare(a))[0] ?? null;

  return (
    <div className="bg-[var(--bg-panel)]">
      <div className="grid grid-cols-1 divide-y divide-[var(--seam)] border-b border-[var(--seam)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            <span>Comercios Activos</span>
            <Store aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-best)]" />
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[var(--ink-primary)] tabular-nums">
            {enabledRetailers.length} / {retailers.length}
          </div>
          <div className="mt-1 text-xs text-[var(--ink-secondary)]">
            {activeRegions.length > 0
              ? `Cobertura: ${activeRegions.join(", ")}`
              : "Sin comercios habilitados"}
          </div>
        </div>

        <div className="px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            <span>Estado del Worker</span>
            <Activity aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-info)]" />
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[var(--ink-primary)] tabular-nums">
            {heartbeats.length > 0
              ? `${healthyJobsCount} / ${heartbeats.length} saludables`
              : "Sin ciclos"}
          </div>
          <div className="mt-1 text-xs text-[var(--ink-secondary)]">
            {alertJobsCount > 0 ? (
              <span className="text-[var(--accent-warn-soft)]">
                {alertJobsCount} tarea(s) con estado parcial o fallido
              </span>
            ) : heartbeats.length > 0 ? (
              "Todas las tareas operan dentro de lo esperado"
            ) : (
              "Esperando ejecución inicial del worker"
            )}
          </div>
        </div>

        <div className="px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            <span>Último Ciclo Registrado</span>
            <Clock aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-warn)]" />
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-[var(--ink-primary)] tabular-nums">
            {formatRelativeIso(latestCycleIso)}
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--ink-muted)] tabular-nums">
            {totalCycles} ciclos acumulados entre {heartbeats.length} tarea(s)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[var(--seam)] xl:grid-cols-12 xl:divide-x xl:divide-y-0">
        <div className="xl:col-span-6">
          <div className="flex items-center justify-between border-b border-[var(--seam)] bg-[var(--bg-inset)] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-primary)]">
              <Store aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-best)]" />
              Conectores de Comercios
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {enabledRetailers.length} activos
            </span>
          </div>
          <div className="divide-y divide-[var(--seam-subtle)]">
            {retailers.map((retailer) => (
              <div
                key={retailer.slug}
                className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[var(--ink-primary)]">
                    {retailer.name}
                  </div>
                  <div className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                    {retailer.primaryRegion} · {retailer.adapterKey} (
                    {retailer.defaultCurrency})
                  </div>
                </div>
                <span
                  className={
                    retailer.status === "active"
                      ? "shrink-0 border border-[var(--accent-best)]/35 bg-[var(--bg-best-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-best)]"
                      : retailer.status === "beta"
                        ? "shrink-0 border border-[var(--accent-warn)]/35 bg-[var(--bg-warn-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-warn-soft)]"
                        : "shrink-0 border border-[var(--seam)] bg-[var(--bg-inset)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]"
                  }
                >
                  {RETAILER_STATUS_LABELS[retailer.status] ?? retailer.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-6">
          <div className="flex items-center justify-between border-b border-[var(--seam)] bg-[var(--bg-inset)] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-primary)]">
              <Cpu aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-info)]" />
              Tareas del Worker y Estado
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {heartbeats.length} tareas
            </span>
          </div>
          {heartbeats.length === 0 ? (
            <div className="px-4 py-6 text-xs text-[var(--ink-muted)] sm:px-6">
              Aún no hay ciclos registrados. Ejecuta{" "}
              <code className="font-mono text-[var(--accent-best)]">
                pnpm worker:once
              </code>{" "}
              o{" "}
              <code className="font-mono text-[var(--accent-best)]">
                pnpm worker
              </code>{" "}
              para iniciar la ingesta.
            </div>
          ) : (
            <div className="divide-y divide-[var(--seam-subtle)]">
              {heartbeats.map((hb) => {
                const rawStatus = hb.isExecuting
                  ? "running"
                  : hb.lastCycleStatus;
                const statusLabel = JOB_STATUS_LABELS[rawStatus] ?? rawStatus;
                return (
                  <div key={hb.jobName} className="px-4 py-3 sm:px-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[var(--ink-primary)]">
                          {JOB_DISPLAY_NAMES[hb.jobName] ?? hb.jobName}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                          Último ciclo: {formatRelativeIso(hb.lastCycleAt)} ·
                          Ciclos: {hb.cycleCount}
                        </div>
                      </div>
                      <span
                        className={
                          rawStatus === "completed"
                            ? "shrink-0 border border-[var(--accent-best)]/35 bg-[var(--bg-best-tint)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-best)]"
                            : rawStatus === "partial" ||
                                rawStatus === "running"
                              ? "shrink-0 border border-[var(--accent-warn)]/35 bg-[var(--bg-warn-tint)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-warn-soft)]"
                              : rawStatus === "failed"
                                ? "shrink-0 border border-[var(--accent-danger)]/35 bg-[var(--bg-danger-tint)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-danger)]"
                                : "shrink-0 border border-[var(--seam)] bg-[var(--bg-inset)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]"
                        }
                      >
                        {statusLabel}
                      </span>
                    </div>
                    {hb.lastError && (
                      <p className="mt-1.5 truncate font-mono text-[11px] text-[var(--accent-danger)]">
                        Error: {hb.lastError}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
