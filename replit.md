# LoanFlow

A full-stack loan refinancing and consolidation platform MVP for prototyping and investor demonstrations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/loan-platform run dev` — run the frontend (port 23352)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/loanApplications.ts` — loan application table
- `lib/db/src/schema/payments.ts` — payments table
- `artifacts/api-server/src/routes/loans.ts` — all loan, payment, and dashboard routes
- `artifacts/api-server/src/lib/loanMath.ts` — loan math engine (10% APR, amortization calculator)
- `artifacts/loan-platform/src/` — React frontend

## Architecture decisions

- Baseline 10% APR is hardcoded in `loanMath.ts` as the single source of truth — all derived values (monthly payment, total interest, amortization) are calculated from this.
- `calculateLoan()` uses the standard annuity formula: `M = P * [r(1+r)^n] / [(1+r)^n - 1]`.
- Payments reduce `remaining_balance` on the loan application record; when balance hits 0, status auto-updates to `closed`.
- Credit check and Plaid bank linking are fully simulated — no external API credentials required.
- Stripe payment is simulated via `useCreatePayment` mutation — records a completed payment and updates the remaining balance.

## Product

- **Landing page** — hero CTA with trust indicators
- **Multi-step application form** (/apply) — 4 steps: Personal Info → Loan Details → Review & Quote → Success
- **Quote calculator** — live preview of monthly payment, total payment, and total interest before submitting
- **User dashboard** (/dashboard) — summary stats, amortization schedule table, recent applications, mock payment flow
- **Mock integrations** — simulated credit approval badge and Plaid bank-linked status

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm run typecheck:libs` after changing `lib/*` packages before checking artifact typechecks.
- After any OpenAPI spec change, re-run codegen: `pnpm --filter @workspace/api-spec run codegen`
- Numeric fields from PostgreSQL come back as strings via `pg` driver — use `toNum()` helper in routes to parse.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
