# Checkout and signed-in release checks

GitHub Actions uses two distinct checks:

- **Production smoke:** public-route checks only. No test accounts, progress writes, or payment attempts on production.
- **Isolated browser regressions:** desktop and mobile sign-in, Parents completion, Journey practice/workbook, checkout request/return, and duplicate payment prevention. Playwright runs the app on loopback with synthetic accounts, blocks external network requests, and simulates Supabase and the Stripe return/verification. Run with `npm run test:isolated`.

A green isolated run is not proof of live checkout, Stripe webhooks, live learner permissions, or end-to-end entitlement creation. Before a billing release, use a dedicated sandbox/preview with separate Supabase data and Stripe test keys, test webhook endpoint and signing secret, and no production email integrations. Use an eligible synthetic learner (not a fresh signup that already has the complimentary Journey trial) and confirm:

1. Sign in and open Journey checkout. Confirm the Stripe hosted Checkout session belongs to the test account and is in test mode before using a test card.
2. Complete checkout. In the Stripe sandbox, verify event delivery to the sandbox webhook and confirm the sandbox database has exactly one completed purchase plus the correct entitlement. Verify the learner dashboard and duplicate payment guard.
3. Run Parents and Journey as dedicated synthetic learners and verify persistence and access against the sandbox database.

Do not attach production keys or customer data to the sandbox or rerun the legacy payment job against the production URL.
