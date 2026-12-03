---
name: "Harpy Radar — Consola Grafito de Precisión"
description: "Dark-first, 1px hairline-seamed graphite price-comparison design system for Venezuelan basic basket transparency."
colors:
  graphite-ground: "#0e1012"
  graphite-panel: "#14171a"
  graphite-elevated: "#1a1e23"
  graphite-inset: "#111316"
  seam-hairline: "#262b31"
  seam-subtle: "#1d2127"
  seam-strong: "#373f49"
  ink-primary: "#edf0f4"
  ink-secondary: "#a1aab5"
  ink-muted: "#848e9b"
  accent-best: "#34d399"
  accent-warn: "#f59e0b"
  accent-warn-soft: "#fcd34d"
  accent-danger: "#f87171"
  accent-info: "#60a5fa"
  accent-series-alt: "#a78bfa"
  warn-tint: "#1b160f"
  danger-tint: "#1d1315"
typography:
  display:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0em"
  body:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.08em"
rounded:
  none: "0px"
  crisp: "2px"
  mark: "3px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-compare:
    backgroundColor: "{colors.graphite-inset}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 10px"
  button-compare-hover:
    backgroundColor: "{colors.graphite-inset}"
    textColor: "{colors.accent-best}"
  tab-active:
    backgroundColor: "{colors.graphite-elevated}"
    textColor: "{colors.accent-best}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  tab-inactive:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  input-search:
    backgroundColor: "{colors.graphite-panel}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "6px 28px 6px 32px"
  chip-category:
    backgroundColor: "{colors.graphite-inset}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "2px 8px"
  panel-surface:
    backgroundColor: "{colors.graphite-panel}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.none}"
    padding: "16px 24px"
---

# Design System: Harpy Radar

## Overview

**Creative North Star: "La Consola Grafito de Precisión"**

Harpy Radar treats grocery and basic-basket comparison in Venezuela as an unvarnished analytical instrument rather than a generic SaaS dashboard. Every surface sits flush inside a unified matte graphite frame divided strictly by 1px hairline seams, eliminating floating rounded cards, decorative glows, and blue-tinted dark gradients.

Color appears solely to carry verifiable economic meaning—identifying the lowest unit price, flagging parallel-market exchange divergence, or exposing outlier retail markups—so shoppers scanning on a bright phone in a supermarket aisle or comparing tables at home read truth at a glance.

**Key Characteristics:**
- Flush, full-bleed 1px hairline-seamed workspace (`1600px` max frame) with zero floating card shadows.
- Neutral matte graphite hierarchy (`#0e1012` ground, `#111316` inset rails, `#14171a` working panels, `#1a1e23` active surfaces).
- Strict separation between prose clarity (`Manrope`) and tabular measurement (`JetBrains Mono` with `tabular-nums`).
- Syntax-derived semantic accents reserved exclusively for data and operational state.
- Dual-density responsiveness: sortable hairline tables on desktop and one-handed in-aisle rows on mobile.

## Colors

The palette pairs neutral matte graphite surfaces with high-contrast chalk inks and strictly functional state accents.

### Primary
- **Savings Emerald** (`#34d399`): Marks optimal unit prices, monthly basket savings, official BCV USD reference values, and healthy availability states.
- **Parallel Amber** (`#f59e0b`) and **Soft Amber** (`#fcd34d`): Flags parallel exchange rates, exchange-rate gap, elevated price dispersion (`>= 40%`), and daily anomaly digest headers.

### Secondary
- **Reference Steel Blue** (`#60a5fa`): Identifies institutional CENDAS-FVM / OVF chart series, average-price baselines, presentation filter selection, and upcoming proximity-map slots.
- **Series Lavender** (`#a78bfa`): Secondary comparison bar series in multi-series benchmark charts only.

### Tertiary
- **Outlier Crimson** (`#f87171`): Reserved strictly for critical price dispersion (`>= 75%` or detected outliers), out-of-stock status, and worker failures.

### Neutral
- **Graphite Ground** (`#0e1012`): Root viewport canvas behind the bounded instrument frame.
- **Graphite Inset** (`#111316`): Header, navigation tab rail, filter toolbar, and table header surfaces, subtly textured with a `16px` micro-dot matrix on headers.
- **Graphite Panel** (`#14171a`): Primary reading surface for KPI panes, comparison tables, charts, and inputs.
- **Graphite Elevated** (`#1a1e23`): Active tab fills, segmented currency selection, and row hover feedback.
- **Structural Seam** (`#262b31`), **Subtle Row Seam** (`#1d2127`), and **Strong Seam** (`#373f49`): 1px structural dividers replacing shadows and card gaps.
- **Primary Chalk Ink** (`#edf0f4`), **Secondary Slate Ink** (`#a1aab5`), and **Muted Ash Ink** (`#848e9b`): High-contrast text hierarchy tuned for >4.5:1 legibility on `#14171a`.

### Named Rules
**The State-Only Accent Rule.** Chromatic accents never appear as ambient decoration, gradients, or brand wallpaper; if an element does not signal savings, warning, outlier status, or active selection, it stays neutral graphite.

**The Warm-Surface Ink Rule.** Text sitting on `#1b160f` (`warn-tint`) uses warm-tinted parchment (`#e5d5bc`) or `#fcd34d` rather than cool slate gray so warning seams stay cohesive and readable.

## Typography

**Display Font:** `Manrope` (with `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`)
**Body Font:** `Manrope` (with `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`)
**Label/Mono Font:** `JetBrains Mono` (with `ui-monospace, SFMono-Regular, Menlo, monospace`)

**Character:** `Manrope` provides tight, geometric readability for Spanish product names and UI controls, while `JetBrains Mono` enforces strict column alignment (`font-variant-numeric: tabular-nums`) across currencies, unit denominators, and dispersion deltas.

### Hierarchy
- **Display** (`800`, `1.25rem–1.5rem`, `1.15`, `-0.025em`): Primary `Harpy Radar` and product comparison `<h1>` titles.
- **Headline** (`700`, `1.5rem–2.25rem`, `1.05`, `-0.02em`, `JetBrains Mono`): Optimal monthly basket total and headline KPI metrics.
- **Title** (`600`, `0.875rem–1rem`, `1.35`): Chart section titles, anomaly digest headlines, and mobile product links.
- **Body** (`500`, `0.875rem`, `1.5`, max `65–75ch`): Product descriptions, anomaly summaries, and retailer names.
- **Label** (`600`, `0.625rem–0.6875rem`, `0.08em`, uppercase, `JetBrains Mono`): Table column headers, FX cell labels, and small-caps pane headers.

### Named Rules
**The Tabular Truth Rule.** Every currency amount, exchange rate, percentage spread, and unit denominator uses `JetBrains Mono` with `tabular-nums` so numbers align vertically down every table column.

**The No-Eyebrow Rule.** Never stack small uppercase kicker badges above headings; headings and inline metadata carry their own hierarchy without decorative eyebrows.

## Layout

- **Bounded Seam Frame:** Content sits inside a `1600px` max-width container (`#14171a`) bounded by left/right 1px seams (`#262b31`) above `1600px`, eliminating outer margin clutter below it.
- **Asymmetric Shopper Hierarchy:** The top summary band allocates `1.65fr` to the optimal monthly basket and savings readout, followed by two `1fr` reference and coverage panes, keeping operational telemetry isolated in a secondary right-aligned tab.
- **Responsive Structural Pivot:** Below `768px` (`md`), multi-column price and chain tables pivot to dedicated full-width vertical shopper rows (`ProductMobileList` and `ProductComparisonMobile`) rather than squeezing horizontal scrollbars on phones.
- **Spacing Rhythm:** Compact structural padding (`10px–16px` mobile, `16px–24px` desktop) with seamless `1px` dividers (`divide-y` / `divide-x` / `gap-px`) instead of `12px–16px` card gutters.

## Elevation & Depth

Surfaces are completely flat at rest—zero drop shadows, zero ambient blurs, and zero glassmorphism. Hierarchy and grouping are communicated strictly by tonal stepping (`#0e1012` → `#111316` → `#14171a` → `#1a1e23`) and `1px` structural hairlines (`#262b31`). Hover and keyboard focus states shift background tone (`#1a1e23`) or sharpen border contrast (`#373f49` / `#34d399`).

### Named Rules
**The 1px Seam Rule.** Divide adjacent panels, FX cells, table rows, and expanded digest grids with 1px structural borders (`#262b31` or `#1d2127`), never nested rounded cards or shadow elevation.

## Shapes

- **Rectilinear Precision (`0px` default radius):** All panels, segmented controls, search inputs, table cells, and category tags use sharp `0px` corners.
- **Micro Radii (`2px–3px` max):** Reserved exclusively for Recharts bar caps (`2px`), chart tooltips (`2px`), scrollbar thumbs (`2px`), and the geometric `HarpyMark` brand emblem (`3px`).
- **Prohibited Silhouettes:** No rounded-pill buttons (`9999px`), no one-sided colored bars on rounded boxes, and no circular icon-tile badges.

## Components

Every component shares one crisp `1px`-bordered vocabulary with consistent height (`32px–36px` touch/click targets) and sharp `#34d399` focus outlines.

### Buttons
- **Shape:** Sharp rectangular (`0px` radius), `1px solid #373f49`.
- **Primary / Action (`Comparar ↗`):** Inset background (`#111316`), primary chalk text (`#edf0f4`), `JetBrains Mono` `11px` semibold, `6px 10px` padding.
- **Hover / Focus:** Border shifts to `#34d399`, text shifts to `#34d399`, focus uses a `2px solid #34d399` outline with `2px` offset.
- **Segmented Controls (Region / Currency):** Joined `1px` bordered button strip with shared internal `1px` seams (`divide-x`), active segment tinted (`rgba(52, 211, 153, 0.08)` or `#1a1e23`) with `#34d399` ink.

### Chips
- **Style:** Sharp rectangular tags (`0px` radius) with `1px solid #262b31`, `#111316` fill, `JetBrains Mono` `10px–11px`, `2px 8px` padding.
- **State:** Neutral for product categories; semantic borders and tints (`best`, `warn`, `danger`, `info`) strictly for price savings, outlier flags, product tier, and upcoming `Mapa cercano · Pronto` roadmap tags.

### Cards / Containers
- **Corner Style:** `0px` radius, flush to parent container seams.
- **Background:** `#14171a` (panel) or `#1b160f` (anomaly warning seam).
- **Shadow Strategy:** None (`box-shadow: none`).
- **Border:** `1px solid #262b31` structural seams or `gap-px bg-[#262b31]` grid dividers.
- **Internal Padding:** `12px 16px` on mobile, `16px 24px` on desktop.

### Inputs / Fields
- **Style:** `1px solid #262b31` stroke, `#14171a` background, `0px` radius, `32px–36px` height, `#34d399` caret.
- **Focus:** Border shifts to `#34d399` with crisp focus ring.

### Navigation
- **Style:** Full-width `#111316` tab rail with `role="tablist"` (`Productos`, `Gráficos`, and right-isolated `Operatividad`), paired with an adjacent non-tab roadmap badge (`Mapa cercano · Pronto`) on `md+`. Active tab elevates to `#1a1e23` with `#373f49` border and `#34d399` ink.

### Precision Dispersion Meter
- Inline `56px × 6px` graphite track (`#262b31`) paired with a right-aligned tabular percentage (`JetBrains Mono`) and optional raw-vs-outlier sub-note (`Bruta +196% · 1 atípico`). Fill color scales deterministically: `#34d399` (`< 40%`), `#f59e0b` (`40–74.9%`), and `#f87171` (`>= 75%` or any outlier present).

## Do's and Don'ts

### Do:
- **Do** keep every panel, KPI cell, and filter group flush inside `1px` seams (`#262b31`) per **The 1px Seam Rule**.
- **Do** render all prices, rates, percentages, and denominators in `JetBrains Mono` with `tabular-nums`.
- **Do** provide dedicated vertical mobile views (`< 768px`) that keep store names and `"Disponible"` / `"Agotado"` separated cleanly without mid-word clipping.
- **Do** isolate operational health controls (`Operatividad`) away from primary shopping tasks.

### Don't:
- **Don't** introduce floating `rounded-xl` cards, drop shadows, or `slate-950` blue-tinted dark surfaces.
- **Don't** stack uppercase eyebrows above headings or place decorative `Sparkles` icons in data alerts.
- **Don't** use chromatic accents (`#34d399`, `#f59e0b`, `#f87171`, `#60a5fa`) for non-state decoration.
- **Don't** expose internal source identifiers (`bcv_official`) or animate Recharts lines in ways that freeze partial strokes during captures.
