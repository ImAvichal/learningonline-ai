# Release validation safety and setup

## Status

Production E2E is only the public browser smoke check. It exercises public pages and the isolated browser-intercepted parent fixture; it must never create accounts, use real learner data, enter payment cards, or send email.

The mandatory **Quality Gate / Required authenticated and payment verification** job builds and starts the exact PR code on localhost, uses a separate disposable Supabase project and Stripe test credentials, and fails before network access if any prerequisites are absent. Do not mark this as passing based on source checks or the public smoke suite. Configure both the public validate and sandbox jobs as required branch checks in repository rules before releasing; this PR does not change GitHub repository/environment settings.

## Create a sandbox first (owner-authorised setup)

* Create a separate LeO-only Supabase test project, with matching schema, RLS, triggers, and policies, using synthetic records only. Do not use a clone containing customer data or the production project. Matching schema migration must be checked before a release. Disable all real email delivery and auth hooks; no external customer integrations.
* Create a dedicated Stripe test-mode/sandbox configuration: test publishable and secret keys, test tax settings suitable for checkout; disable customer emails. Use a local webhook signing secret for synthetic signed-event tests (no production endpoint or secret).
* Create a GitHub Actions environment named `release-sandbox`; restrict access to trusted maintainers/reviewers and do not expose secrets to fork workflows. Set the following **environment** variables and secrets (never paste values into source, chat, or logs).

| Type | Name | Meaning |
| --- | --- | --- |
| Variable | E2E_SANDBOX_APPROVED | yes, only after isolation and email suppression verified |
| Variable | E2E_SANDBOX_PROJECT_REF | Exact separate Supabase project reference |
| Secret | E2E_SANDBOX_SUPABASE_URL | HTTPS URL matching that ref |
| Secret | E2E_SANDBOX_SUPABASE_ANON_KEY | Sandbox public API key |
| Secret | E2E_SANDBOX_SUPABASE_SERVICE_ROLE_KEY | Sandbox-only admin key |
| Secret | E2E_SANDBOX_STRIPE_SECRET_KEY | sk_test_ key only |
| Secret | E2E_SANDBOX_STRIPE_PUBLISHABLE_KEY | pk_test_ key only |
| Secret | E2E_SANDBOX_WEBHOOK_SECRET | Local test webhook signing secret, whsec_ |

The sandbox tests provision random confirmed `@example.invalid` test identities through the admin API (no signup emails), seed only their rows, sign in via the real UI, then remove only those fixture IDs. During payment, the test verifies the retrieved Stripe session is test-mode, belongs to the fixture and redirects back to localhost **before** the test card is entered. Stripe still retains test-mode history. Do not reuse a live key, real user account, production URL, or production service role. No email provider credentials are passed to the local app.

## Validate

```sh
node --test scripts/e2e-safety.test.mjs
node scripts/run-required-e2e.mjs smoke
# With only the approved isolated sandbox environment mapped as in quality-gate.yml:
node scripts/run-required-e2e.mjs sandbox
```

Both required checks must pass, not skip, on both desktop and mobile projects. The wrapper also rejects flaky/retried or expected-failure results. Sandbox coverage: parent completion persistence, paid Journey learning and logout, test-mode payment and lasting access, duplicate webhook, old paid-session replay (must preserve Pro), complimentary-trial conversion, fake browser success query, same-currency-only upgrade credit. Hosted Stripe test checkout and local signed webhook are not real external webhook delivery. Actual signup confirmation delivery, refund operations, and independently hosted staging webhook transport are not verified by this gate.

No production database or payment operations should be attempted using this harness. If sandbox services are unavailable, mark release NOT VERIFIED and fix prerequisites instead of weakening the gate. Repository rules/environment configuration and actual sandbox setup remain maintainer actions.
