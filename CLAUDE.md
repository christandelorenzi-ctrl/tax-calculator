# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server (Vite, hot reload)
npm run build     # Type-check (tsc -b) then bundle for production
npm run preview   # Preview production build locally
```

No test or lint scripts are configured.

## Architecture

React 18 SPA built with Vite + TypeScript + Tailwind CSS. All tax logic is self-contained — no external tax APIs.

**Data flow:**
1. User inputs are collected in `RevenueForm` and `ExpenseManager`
2. `useTaxCalculator` hook (in `src/hooks/`) holds all state via `useState` and memoizes results via `useMemo`
3. `calculateTaxes()` in `src/lib/tax-calculator.ts` is the core engine — pure function, no side effects
4. Results are displayed in `TaxResults`

**Key source files:**
- `src/lib/tax-calculator.ts` — all computation logic (URSSAF, IR, TVA, CFE, net)
- `src/lib/constants.ts` — per-activity tax rates and CA/TVA thresholds
- `src/lib/types.ts` — `TaxInput`, `TaxBreakdown`, `Expense`, `ActivityType` interfaces
- `src/hooks/use-tax-calculator.ts` — single state-management hook wiring inputs → outputs

**Layout:** responsive two-column on desktop (inputs left, results right); tab-based on mobile.

## French Tax Domain Context

This targets French **auto-entrepreneurs (micro-entreprise)** for fiscal year 2025.

**5 activity types** with distinct rates (defined in `ACTIVITY_CONFIGS`):

| Type | Social rate | Abattement IR | CA plafond | TVA seuil |
|------|------------|--------------|-----------|----------|
| BIC vente | 12.3% | 71% | €203,100 | €85,000 |
| BIC services artisanal | 21.2% | 50% | €83,600 | €37,500 |
| BIC services commercial | 21.2% | 50% | €83,600 | €37,500 |
| BNC libéral non-réglementé | 24.6% | 34% | €83,600 | €37,500 |
| BNC libéral CIPAV | 23.2% | 34% | €83,600 | €37,500 |

**Key calculations:**
- **URSSAF** = CA × social rate (halved with ACRE option) + CFP (0.1–0.3%)
- **IR (barème)** = progressive scale applied to `CA × (1 − abattement)` divided by family parts (quotient familial)
- **IR (versement libératoire)** = flat CA × 1–2.2%, paid with URSSAF
- **TVA**: franchise en base if CA ≤ seuil and not opted-in; otherwise 20% collected − recoverable from expenses
- **CFE**: exempt if CA ≤ €5,000; ~€500 estimate otherwise

**IR brackets 2025** (per family part):
```
€0–€11,294 → 0% | €11,294–€28,797 → 11% | €28,797–€82,341 → 30%
€82,341–€177,106 → 41% | €177,106+ → 45%
```

When modifying tax rates or thresholds, always update `src/lib/constants.ts`. The calculation logic in `tax-calculator.ts` reads from there.

## Intentional Simplifications

These are deliberate design choices, not bugs. Do not "fix" them without explicit user request.

- **TVA collected at flat 20%** — applied to the full CA regardless of activity. Mixed-rate activities are not supported; the tool targets the common case.
- **CFE fixed at ~€500** — CFE varies by municipality (€247–€7,669). A fixed estimate is shown with a clear disclaimer. Calculating the real amount would require commune-level data outside scope.
- **ACRE applied to the full year** — in reality ACRE covers 12 months from the creation date, which may span two calendar years. Treating it as a full-year reduction is an acceptable approximation for annual estimates.
- **IR estimate on activity income only** — the progressive barème is applied solely to the auto-entrepreneur income, ignoring other household income (salary, investment, etc.). A disclaimer is shown in the UI.
- **TVA credit ignored** — when recoverable TVA exceeds collected TVA, the result is capped at 0 (no refund scenario modelled). Edge case not relevant to the target user.
