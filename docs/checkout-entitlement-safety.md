# Checkout fulfillment and entitlement safety

This change has **not been deployed**. It is a candidate for an isolated test
environment, followed by review of the authenticated and test-mode payment
release gate. Never exercise payment or webhook regressions against live
customer records, live Stripe, or real email recipients.

## Verified schema and behavior

A metadata-only inspection of the deployed schema found a unique index on
`purchases.stripe_session_id` and the following existing purchase fields:
`user_id`, `tier`, `amount`, `currency`, `stripe_session_id`,
`stripe_subscription_id`, `billing_interval`, `region`, `payment_status`.
Stripe customer ID is a **profile** field, not a purchase field.
The two old fulfillment implementations included the missing purchase column
and ignored certain write errors. The old fallback also discarded payment
metadata. No customer rows were read or modified in this inspection.

The shared fulfillment function accepts a complete, paid Stripe session, or
a complete, explicitly zero-cost session (`no_payment_required` and zero
total). It validates the recognized tier and consistent account references.
An unpaid completed event is deferred until Stripe confirms payment.

A unique session prevents duplicate purchase rows; a concurrent duplicate
insert re-reads and validates the winning record. A cancelled/refunded/failed
order cannot be re-confirmed. Every fulfillment path checks persistence
results and reconciles a profile without lowering a verified higher tier.
The profile compare-and-set update retries on concurrent changes. The
authenticated read path also resolves the highest recognized completed tier
instead of the latest inserted purchase.

Existing legitimate legacy subscriptions remain intact. A cancellation
can only revoke a positively identified zero-amount legacy trial when no
other completed paid-tier purchase remains; ambiguous history is not
revoked. The old automatic legacy cleanup referenced a Stripe client that
was not in scope. This change preserves current effective behavior by
flagging possible legacy billing cleanup for review, rather than newly
enabling automatic cancellation. Verify any historic subscription handling
with the billing owner in sandbox before changing it.

## Verification

```sh
node --test tests/unit/checkout-entitlements.test.mjs
```

No API calls, live accounts, payment provider calls, emails, or real data
are involved in these deterministic tests. Cover settlement/metadata,
schema-safe recording, duplicate and conflicting events, late Journey
callbacks after Pro, read and write failures, retries, stale client
reconciliation, and legacy subscription behavior.

For release, run the full authenticated Journey/Parents and payment suite
against a separate Supabase project plus Stripe test/sandbox credentials
and a test-only webhook destination. Disable customer-facing email in that
environment. The unit suite is not proof of production readiness.

## Remaining prerequisites and limitations

- Trial signup provisioning is separate. The deployed profile INSERT policy
  accepts a self-created free profile with no paid/admin/expiry fields, while
  the client fallback attempts a 30-day Journey profile. The client can show
  an optimistic state after a rejected insert. Do not loosen policy to fix
  this; provision the trial in a trusted, authenticated server path with
  explicit issue-once semantics, then verify new-account persistence and
  expiry in a sandbox. No RLS or data change is included here.
- Purchase and profile writes are separate operations. A failed profile
  write leaves a durable purchase to reconcile on retry. A transactional
  database fulfillment routine and durable email outbox can provide stronger
  guarantees, but require schema review/migration. This patch sends no
  duplicate confirmations on replay; if the first attempt recorded a purchase
  and then failed before its email, the retry safely reconciles access but
  may not send a confirmation. Review operational reconciliation.
- Existing server checkout creation still needs an audit of duplicate order
  prevention, the zero-balance upgrade path, and historic paid records which
  previously lacked currency or other fields. Existing list prices and
  checkout creation behavior are unchanged. Do not repair historical data
  without Stripe evidence and a separately reviewed reconciliation plan.
- Cross-table concurrent cancellation and fulfillment require real database
  integration tests before release. No claim of full transactional isolation.
- Roll back the branch's app changes as a unit if integration checks fail.
  No migration or customer-data rollback is needed for the candidate itself.
