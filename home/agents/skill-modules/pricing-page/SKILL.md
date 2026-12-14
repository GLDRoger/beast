---
name: pricing-page
description: Build a SaaS pricing page with tier definitions, feature gating, subscription checkout, customer portal, and checkout success flow.
---

# Pricing Page

Implement a subscription pricing page, server-side feature gating, and checkout wiring matching the project's stack.

## Phase 1: Detect stack & confirm tiers

Inspect framework, auth, DB/ORM, styling system, and existing billing SDK. Confirm tier names, prices, billing intervals (monthly/annual), trial/free limits, and payment provider (load [references/dodo-and-ui.md](references/dodo-and-ui.md) for Dodo Payments checkout, portal, success page, and pricing UI component scaffolds; for Stripe or Lemon Squeezy webhooks see `~/.agents/skill-modules/ship-credits/references/payment-providers.md`).

## Phase 2: Tier Definitions

Create a single source of truth for tiers. Adapt based on the user's answers:

```typescript
// config/pricing.ts

export type Plan = 'free' | 'pro' | 'enterprise';

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    description: 'Get started',
    features: ['[Feature 1]', '[Feature 2]'],
    limits: {
      // Fill based on codebase — e.g., creditsPerMonth: 50
    },
    cta: 'Get Started',
    ctaHref: '/signup',
  },
  pro: {
    name: 'Pro',
    priceMonthly: 0, // fill from user
    priceAnnual: 0,  // fill from user
    description: 'For serious users',
    features: ['Everything in Free', '[Pro Feature 1]', '[Pro Feature 2]'],
    limits: {
      // creditsPerMonth: 500, etc.
    },
    cta: 'Upgrade to Pro',
    highlighted: true,
    badge: 'Most Popular',
  },
} as const;
```

For a credits-based app, add credit pack definitions alongside plan definitions.

## Phase 3: Feature Gating

Create a utility that checks access before any gated feature runs. This is the enforcement layer — everything else is display:

```typescript
// lib/feature-gate.ts

type Plan = 'free' | 'pro' | 'enterprise';

// Define which plans can access which features
// Populate based on what actually exists in the codebase
const FEATURE_ACCESS: Record<string, Plan[]> = {
  'api-access': ['pro', 'enterprise'],
  'export-data': ['pro', 'enterprise'],
  'custom-domain': ['enterprise'],
  'priority-support': ['enterprise'],
};

export function canAccess(userPlan: Plan, feature: string): boolean {
  return FEATURE_ACCESS[feature]?.includes(userPlan) ?? false;
}
```

In API routes, check before any expensive work:

```typescript
export async function POST(req: Request) {
  const user = await getAuthUser(req);

  if (!canAccess(user.plan, 'api-access')) {
    return Response.json(
      { error: 'This feature requires Pro.', upgradeUrl: '/pricing' },
      { status: 403 }
    );
  }

  // ... rest of handler
}
```

In UI, show the locked state rather than hiding the feature. Users need to know the feature exists:

```tsx
function ExportButton({ userPlan }: { userPlan: Plan }) {
  if (!canAccess(userPlan, 'export-data')) {
    return (
      <button
        onClick={() => router.push('/pricing')}
        className="opacity-60"
        title="Upgrade to Pro to export"
      >
        🔒 Export — Pro only
      </button>
    );
  }
  return <button onClick={handleExport}>Export</button>;
}
```

## Phase 4–5: Checkout & Pricing UI

Read [references/dodo-and-ui.md](references/dodo-and-ui.md) for checkout endpoints, customer portal, success page polling, and responsive pricing card templates.

## Phase 6: Verify

```
Flow 1: Feature Gating
[ ] Free user hits gated endpoint → 403 with upgradeUrl
[ ] Pro user hits same endpoint → proceeds normally
[ ] Gated UI shows locked state, links to /pricing

Flow 2: Checkout
[ ] "Upgrade" button creates checkout session
[ ] Redirects to Dodo-hosted checkout page
[ ] userId is in checkout metadata
[ ] After payment, redirects to /checkout/success

Flow 3: Webhook (handled by /dodo-webhook skill)
[ ] Webhook verified and processed
[ ] User plan updated in database
[ ] Success page reflects new plan after polling

Flow 4: Billing Portal
[ ] "Manage billing" link accessible in settings
[ ] Opens Dodo customer portal
[ ] Returns to app after portal actions

Flow 5: Edge Cases
[ ] Users without dodoCustomerId don't crash portal link
[ ] Checkout success polling stops after plan updates
[ ] Env vars in .env.example, not hardcoded
```

See [references/guide.md](references/guide.md) for pricing psychology, A/B test ideas, and advanced feature gating patterns.
