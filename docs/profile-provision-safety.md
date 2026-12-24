# Trusted complimentary Journey provisioning (staging candidate)

This branch is stacked on the checkout entitlement candidate and is **not
approved for production release** until the isolated authenticated/payment
gate passes. No live profile, auth account, migration, policy, or email
changes were performed.

## Why

A metadata-only schema inspection confirmed:

- No non-internal trigger on `auth.users` provisions a profile.
- No public profile/signup/trial/Journey provisioning RPC exists.
- Authenticated profile INSERT permission permits an own free/null tier
  profile only, without admin, Stripe customer, expiry or reminder data.
  The ordinary authenticated UPDATE grants do not permit `selected_tier`
  or `journey_expires_at` changes.
- The browser implementations previously requested a Journey-tier profile
  and 30-day expiry directly, then assumed Journey access even if the
  database write was denied. OAuth was a second, inconsistent provisioning
  path. An old orphan-by-email relink path also attempted an ID rewrite.

Do NOT relax RLS or perform an email-based account reassignment to fix this.

## Contract

`POST /api/auth/provision-profile` authenticates a Supabase bearer token
using server-side `auth.getUser` and the already-configured service client.
The request body is ignored. The caller cannot set account ID, role, tier,
email, admin, expiry or Stripe customer reference.

Only the verified account's exact profile ID is read. An existing profile is
returned unchanged. A profile that does not exist is inserted once with the
existing advertised 30-day Journey offer, anchored to the authoritative auth
account creation timestamp. A profileless account whose original 30-day
window already elapsed gets Parents access and retains that original
expired timestamp; provisioning does not restart a trial. Missing or
inconsistent identity metadata fails closed.

A competing insert is resolved by rereading the verified account ID.
If a unique email belongs to a different historical profile, the endpoint
returns a generic conflict and does not read/reassign/overwrite that
profile. This requires trusted account recovery review to protect existing
progress and purchase history.

Status: 201 new, 200 existing/idempotent retry, 401 invalid identity/token,
409 account conflict or incomplete identity, 503 missing server configuration,
500 database/provider failure. Success contains only the authenticated
learner's persisted profile, and all responses are no-store.

Email signup with a live session waits for a persisted profile before
reporting successful setup. Initial/repeated authenticated profile loading
and OAuth use the same insert-only server path if needed. OAuth no longer
attempts client entitlement writes; it retains its intended redirect and
shows a retry/support option if provisioning fails. Existing trial expiry
cron, prices, content, paid entitlements, and email-confirmation requirements
remain unchanged.

## Verification and release gate

```sh
node --test tests/unit/checkout-entitlements.test.mjs tests/unit/provision-profile.test.mjs
```

Provision tests cover fixed role and expiry, retry/no extension, aged
profileless account, existing Pro/free/expired profile, unique conflict with
other identity, duplicate insert race, auth-token rejection, body tampering,
DB/storage failure and mismatched success response. Only in-memory mock data
and synthetic identities/tokens are used.

Before release, run the full local-isolated browser/signup test and the
authenticated/password/OAuth + Stripe test-mode suite. Check that a real
new sandbox auth user obtains exactly one persisted Journey profile, the
deadline is the verified creation time plus 30 days, no purchase row exists,
and direct browser tier/admin changes remain denied. Repeated calls, old
accounts and cross-ID email conflicts must preserve all existing records.
OAuth provider and email-confirmation settings should be exercised in an
isolated environment before claiming the live signup is verified.

Existing orphan customers and historical account/purchase mismatches must
be handled through a separate evidence-based support process; this branch
does not repair historical data or grant replacement trials.

No schema migration is needed for this application candidate. If the local
integration gate fails, do not merge; no data rollback is required by this
draft.
