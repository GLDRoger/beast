---
name: ship-credits
description: Implement a metered credit/token billing system with atomic ledger transactions, idempotent webhooks (Stripe, Lemon Squeezy, Dodo), frontend balance UI, promo codes, and admin tools.
---

# Ship Credits

Build a complete, race-safe credit/token system tailored to the project's existing stack.

## Phase 1: Understand the project

1. **Detect stack:** inspect framework, DB/ORM (Supabase/Postgres, Prisma, MongoDB), auth, payment SDK, and state library.
2. **Confirm product choices (ask only what's unknown):** credit packs/pricing, signup bonus, action costs, payment provider (Stripe / Lemon Squeezy / Dodo), and whether promo codes or admin tools are needed.

## Core architecture invariants

- **Atomic ledger:** deduct/add credits inside a DB transaction or atomic RPC (`WHERE balance >= cost`) so concurrent requests never double-spend or go negative.
- **Immutable audit trail:** record every mutation in `credit_transactions` (`user_id`, `amount`, `balance_after`, `type`, `reference_id`, `metadata`).
- **Idempotent webhooks:** verify raw-body cryptographic signatures first and enforce a unique constraint on `provider_event_id` / `checkout_id` so webhook retries never double-credit.
- **Fail-closed middleware:** check and reserve/deduct credits at the owning server boundary before expensive work; refund cleanly on upstream failure.

## Load scaffolds as needed

- **DB schemas (SQL/Supabase, Prisma, MongoDB) & backend credit service/middleware:** [references/backend-scaffolds.md](references/backend-scaffolds.md)
- **Payment provider checkout + webhook handlers (Stripe, Lemon Squeezy, Dodo):** [references/payment-providers.md](references/payment-providers.md)
- **Frontend Zustand store, sync hook, UI components, promo codes & admin endpoints:** [references/frontend-and-admin.md](references/frontend-and-admin.md)

## Wire up and verify

### Verification Checklist

After scaffolding, walk through these flows:

```
Flow 1: New User Signup
[ ] User signs up → gets FREE_CREDITS
[ ] Credit balance shows in UI
[ ] Transaction logged: reason='signup_bonus'

Flow 2: Spend Credits
[ ] User triggers action → credits deducted
[ ] UI updates optimistically
[ ] Server validates balance before processing
[ ] 402 returned if insufficient
[ ] Transaction logged with correct reason

Flow 3: Buy Credits
[ ] User clicks buy → redirected to checkout
[ ] Payment succeeds → webhook received
[ ] Webhook verified → credits added
[ ] Idempotent (double webhook doesn't double-credit)
[ ] UI refreshes with new balance
[ ] Transaction logged: reason='purchase'

Flow 4: Promo Code
[ ] User enters code → credits added
[ ] Code usage incremented
[ ] Expired/used codes rejected
[ ] Email-restricted codes enforced

Flow 5: Edge Cases
[ ] Insufficient credits → clear error, buy CTA shown
[ ] Concurrent requests → no negative balance (DB constraint or check)
[ ] Webhook arrives before redirect → still works
[ ] Network error during action → optimistic deduction rolled back
```

Tell the user which flows are wired and which need manual testing.

## Important Notes

- **Never trust the frontend balance.** Always validate server-side. The frontend balance is for UX only.
- **Log every credit change.** The credit_transactions table is your source of truth, not the credits column. If they ever disagree, transactions win.
- **Idempotency on webhooks is non-negotiable.** Payment providers retry. Double-crediting loses you money.
- **HTTP 402** is the correct status code. Not 403, not 400. 402 means "Payment Required."
- **Start simple.** One credit pack at one price. Add tiers later when you have data on what users actually buy.
