# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Everyday shoppers in Venezuela (initially La Guaira and Caracas) operating in two primary real-world scenes:
1. **Home / pre-shop planning (desktop and mobile)**: Comparing unit prices across chains, estimating weekly/monthly basket cost, and tracking the BCV vs. parallel exchange-rate gap before deciding where to shop.
2. **In-aisle quick verification (mobile)**: Checking quickly on a phone inside a supermarket or pharmacy whether a shelf price is inflated and which chain offers a fairer unit price—evolving toward locating the best nearby price on a map.

## Product Purpose

Give Venezuelan shoppers a trustworthy, unit-normalized reference for basic basket products so they can compare real prices across retailers and avoid overpaying in a market marked by aggressive pricing, high dispersion, and non-standardized package sizes. Success means a shopper can tell in seconds what a fair unit price is, which chain is cheapest, and whether a listed price is an outlier.

## Positioning

Harpy Radar extracts real daily prices from 7 active retail chains across La Guaira and Caracas and normalizes them deterministically into comparable base units (`$/kg`, `$/L`, `$/lata`, `$/unit`) with MAD-based outlier-resistant dispersion detection, dual exchange-rate visibility (official BCV USD/EUR, parallel USD, and exchange gap), and a cached daily anomaly digest—all at near-zero operating cost (zero LLM calls in request paths).

## Operating Context

- Dual-currency economy (VES, official BCV USD, parallel USD) where headline package prices mislead shoppers due to mismatched gram/ml sizes and wide cross-chain spreads.
- Public, no-login read-only web tool used in both bright retail lighting on phones and longer planning sessions on desktop.
- Upcoming evolution: integrating a proximity map so shoppers can find the best nearby price by location.

## Capabilities and Constraints

- **Stack & boundaries**: Next.js 16, React 19, Tailwind CSS 4, Recharts, Drizzle ORM + PostgreSQL (Vercel + Supabase + GitHub Actions).
- **Existing surfaces to preserve functionally**:
  - Main dashboard (`/`): basket summary, FX rates (BCV USD, BCV EUR, Parallel USD, exchange gap), daily anomaly digest, region/category/search/3-currency (`USD BCV`, `VES`, `USD Paralelo`) filters, normalized product table, benchmark & category charts, and retailer/job operations view.
  - Product comparison page (`/products/[slug]`): cross-chain offer comparison, presentation/package-size filter, alternatives, and price history chart.
  - Backend query endpoints including shopping-list optimization (`/api/shopping/best-places`).
- **Information hierarchy commitment**: Prioritize the everyday shopper first. Preserve operational diagnostics (Operatividad / Conectores activos), but move them to a secondary plane rather than competing with shopping tasks at the top level.
- **Map readiness**: Navigation and product/chain presentation must leave a clean, natural home for the upcoming nearby-store price map without fabricating live coordinates or distances before the feature exists.
- **Engineering constraints**: Zero LLM calls in dashboard request paths; ESLint 350-line limit per source file; no wildcard re-exports; isolated unit test verification (`scripts/verify-release.mjs`).

## Brand Commitments

- Name: **Harpy Radar** (preserved).
- User-facing UI copy, labels, and product names stay in clear, natural Venezuelan Spanish.
- Factual integrity: never fabricate store distances, promotional claims, user accounts, or unverified prices.

## Evidence on Hand

- 41 canonical Venezuelan basic basket items (`src/features/catalog/domain/canonical-basket.ts`) mapped to CENDAS-FVM categories.
- 7 live retailer connectors (`src/features/retailers/infrastructure/connectors/`): Bahía Supermarket, Rio Supermarket, Farmatodo Venezuela, Central Madeirense (Maiquetía), Punto al Mayor, Viva Supercentro, and Locatel.
- Institutional reference benchmarks (CENDAS-FVM / OVF) in `src/features/basket/domain/reference-benchmarks.ts`, live BCV + parallel FX feeds, and daily anomaly digests.
- **Absences not to fabricate**: user login/accounts, real-time GPS distances/coordinates (until map integration lands), store reviews, or synthetic promo badges.

## Product Principles

1. **Shopper clarity before operational telemetry**: Lead with prices, savings, and anomalies; keep scraper health secondary.
2. **Unit truth over package illusion**: Always anchor comparison on normalized unit prices (`$/kg`, `$/L`, `$/lata`, `$/unit`).
3. **Dual-currency honesty**: Keep BCV, bolívares, parallel USD, and the exchange gap legible without mental math.
4. **Fast in the aisle, thorough at home**: Equal craft for one-handed phone checks and desktop comparison tables.
5. **Built to grow into local geography**: Treat chains and regions as real places ready to connect to a proximity map.

## Accessibility & Inclusion

- High readability in bright supermarket lighting (mobile) and low-light home planning, targeting WCAG 2.2 AA contrast.
- Tabular numerals (`tabular-nums`) for all prices, rates, and percentages; semantic status cues never conveyed by color alone; full keyboard and screen-reader support for tabs, filters, and comparison tables.
