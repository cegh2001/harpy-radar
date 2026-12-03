---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/products/[slug]/page.tsx"]
---

# Surface Brief: Harpy Radar Dashboard & Product Comparison

- **Scope:** `/` (`src/app/page.tsx`) and `/products/[slug]` (`src/app/products/[slug]/page.tsx`)
- **Mode:** operate
- **Audience & Job:** Venezuelan shoppers in La Guaira and Caracas comparing normalized unit prices across 7 chains both when planning a monthly basket at home (desktop/mobile) and when verifying shelf prices in-aisle (mobile).
- **Key Actions & Constraints:** Search/filter 41 canonical products, switch currencies (`USD BCV`, `VES`, `USD Paralelo`), spot outlier spreads and daily anomalies, drill into `/products/[slug]` chain/presentation comparisons, keep `Operatividad` secondary, and reserve a clean future slot for `Mapa cercano` without fabricating coordinates or distances.

## Direction contract

THESIS: Harpy Radar is a flush, 1px hairline-seamed graphite price-comparison instrument for Venezuelan shoppers—refusing floating blue-slate SaaS card grids and ops-first KPI symmetry so fair unit prices, BCV/parallel gap, and abusive spreads scan in one glance.

OWN-WORLD: Matte neutral graphite ground (`#0E1012`), panel surface (`#14171A`), elevated hover (`#1A1E23`), 1px structural seams (`#262B31`), `Manrope` UI typography paired with `JetBrains Mono` tabular figures, and strict syntax-derived state accents only (`#34D399` best price/savings, `#F59E0B` parallel/spread warning, `#F87171` outlier/out-of-stock, `#60A5FA` reference/map).

STORY: A Venezuelan shopper immediately sees the optimal monthly basket cost and exact monthly savings against market average, reads live BCV vs. parallel rates and gap without math, filters or searches any of the 41 normalized staples, spots overpriced dispersion via an inline precision range meter, and drills into `/products/[slug]` to compare chains and presentations—whether planning at home on desktop or checking a shelf price on mobile.

FIRST VIEWPORT: Full-width seamed workspace (`max-w-[1600px]`): top bar with `<h1>` Harpy Radar + inline La Guaira/Caracas cut-off metadata on the left and a flush 4-cell FX rail (`BCV USD`, `BCV EUR`, `Paralelo`, `Brecha`) on the right; asymmetric 3-pane summary band led by the wide optimal monthly basket + live savings readout (demoting scraper connectors out of top KPIs); seamed navigation bar placing `Productos`, `Gráficos`, and `Mapa cercano · Pronto` left and isolating `Operatividad` on the far right; compact collapsible anomaly seam; filter/search/currency toolbar; and the sortable normalized product table (or thumb-scannable mobile list) immediately above the fold with search (`input[type="search"]`) as the instant primary action.

FORM: Chosen catalog challenger `digital-design-canon-dark-first-developer-console` (competitive hand pick from Operate roll, `seed:b20bd77b8e25b8ee`), carrying its graphite hairline-seam workspace, small-caps mono headers, state-only accents, and deliberate isolation of operational controls into standard web Operate components, with an inline **Precision Dispersion Meter** + **Mobile In-Aisle Shopper List** as signature moves.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
