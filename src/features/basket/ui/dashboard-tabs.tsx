"use client";

import { useRef, type KeyboardEvent } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  HeartPulse,
  MapPin,
  ShoppingBasket,
} from "lucide-react";
import {
  DASHBOARD_TABS,
  type DashboardTab,
} from "../domain/dashboard-tab";

interface DashboardTabsProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  productCount: number;
  totalProductCount: number;
  activeRetailersCount: number;
  totalRetailersCount: number;
  hasHealthAlerts: boolean;
}

export function DashboardTabs({
  activeTab,
  onSelectTab,
  productCount,
  totalProductCount,
  activeRetailersCount,
  totalRetailersCount,
  hasHealthAlerts,
}: DashboardTabsProps) {
  const tabRefs = useRef<Record<DashboardTab, HTMLButtonElement | null>>({
    products: null,
    charts: null,
    health: null,
  });

  const primaryTabs: Array<{
    id: DashboardTab;
    label: string;
    badge: string;
    icon: typeof ShoppingBasket;
  }> = [
    {
      id: "products",
      label: "Productos",
      badge: `${productCount}/${totalProductCount}`,
      icon: ShoppingBasket,
    },
    {
      id: "charts",
      label: "Gráficos",
      badge: "2",
      icon: BarChart3,
    },
  ];

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) {
    let targetIndex: number | null = null;

    if (event.key === "ArrowRight") {
      targetIndex = (currentIndex + 1) % DASHBOARD_TABS.length;
    } else if (event.key === "ArrowLeft") {
      targetIndex =
        (currentIndex - 1 + DASHBOARD_TABS.length) % DASHBOARD_TABS.length;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = DASHBOARD_TABS.length - 1;
    }

    if (targetIndex === null) return;

    event.preventDefault();
    const nextTab = DASHBOARD_TABS[targetIndex];
    tabRefs.current[nextTab]?.focus();
    onSelectTab(nextTab);
  }

  const healthActive = activeTab === "health";

  return (
    <div className="flex items-center justify-between gap-2 overflow-x-auto border-b border-[var(--seam)] bg-[var(--bg-inset)] px-4 py-1.5 sm:px-6 sm:py-2">
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <div
          role="tablist"
          aria-label="Vistas del monitor"
          className="flex flex-1 items-center gap-1.5"
        >
          {primaryTabs.map((tab, index) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => onSelectTab(tab.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={
                  isActive
                    ? "inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[var(--seam-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-best)] transition-colors sm:min-h-9 sm:gap-2 sm:px-3 sm:py-1.5"
                    : "inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-transparent bg-transparent px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--seam)] hover:bg-[var(--bg-panel)] hover:text-[var(--ink-primary)] sm:min-h-9 sm:gap-2 sm:px-3 sm:py-1.5"
                }
              >
                <Icon
                  aria-hidden="true"
                  className={
                    isActive
                      ? "h-3.5 w-3.5 text-[var(--accent-best)]"
                      : "h-3.5 w-3.5 text-[var(--ink-muted)]"
                  }
                />
                <span>{tab.label}</span>
                <span
                  className={
                    isActive
                      ? "border border-[var(--accent-best)]/30 bg-[var(--bg-best-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-best)] tabular-nums"
                      : "border border-[var(--seam)] bg-[var(--bg-panel)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] tabular-nums"
                  }
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}

          <button
            ref={(el) => {
              tabRefs.current.health = el;
            }}
            type="button"
            role="tab"
            id="tab-health"
            aria-selected={healthActive}
            aria-controls="panel-health"
            tabIndex={healthActive ? 0 : -1}
            onClick={() => onSelectTab("health")}
            onKeyDown={(event) => handleKeyDown(event, 2)}
            className={
              healthActive
                ? "ml-auto inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[var(--seam-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-best)] transition-colors sm:min-h-9 sm:gap-2 sm:px-3 sm:py-1.5"
                : "ml-auto inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[var(--seam)] bg-transparent px-2.5 py-1 text-xs font-semibold text-[var(--ink-muted)] transition-colors hover:border-[var(--seam-strong)] hover:text-[var(--ink-secondary)] sm:min-h-9 sm:gap-2 sm:px-3 sm:py-1.5"
            }
          >
            <HeartPulse
              aria-hidden="true"
              className={
                healthActive
                  ? "h-3.5 w-3.5 text-[var(--accent-best)]"
                  : "h-3.5 w-3.5 text-[var(--ink-muted)]"
              }
            />
            <span className="hidden sm:inline">Operatividad</span>
            <span className="sm:hidden">Estado</span>
            <span
              className={
                hasHealthAlerts
                  ? "inline-flex items-center gap-1 border border-[var(--accent-warn)]/40 bg-[var(--bg-warn-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-warn-soft)] tabular-nums"
                  : "inline-flex items-center gap-1 border border-[var(--seam)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] tabular-nums"
              }
            >
              {hasHealthAlerts ? (
                <AlertTriangle
                  aria-hidden="true"
                  className="h-2.5 w-2.5 text-[var(--accent-warn)]"
                />
              ) : (
                <CheckCircle2
                  aria-hidden="true"
                  className="h-2.5 w-2.5 text-[var(--accent-best)]"
                />
              )}
              {activeRetailersCount}/{totalRetailersCount}
            </span>
          </button>
        </div>

        <span
          aria-label="Mapa de precios cercanos próximamente"
          className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap border border-dashed border-[var(--seam-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)] md:inline-flex"
        >
          <MapPin
            aria-hidden="true"
            className="h-3.5 w-3.5 text-[var(--accent-info)]"
          />
          <span>Mapa cercano</span>
          <span className="border border-[var(--accent-info)]/30 bg-[var(--bg-info-tint)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-info)]">
            Pronto
          </span>
        </span>
      </div>
    </div>
  );
}
