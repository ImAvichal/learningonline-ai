# LeO AI first-party funnel measurement

This change adds one GA4-only custom event, `leo_funnel_step`, to the site's existing GA4 property. It is sent only when the browser's saved analytics choice is explicitly true. No assessment answers, scores, identities, email addresses, user IDs, or Stripe session IDs are included in the new event. Existing GTM ecommerce events are not replaced.

Create two event-scoped custom dimensions in GA4: `funnel_step` and `funnel_source`. Build a funnel exploration with these steps:

1. Landing page (existing page_view)
2. assessment_started / assessment_completed
3. signup_completed (email account signup; OAuth and database-backed signup totals need separate reconciliation)
4. learning_started (actual lesson opened, not independently verified completion)
5. checkout_started
6. purchase_verified (paid checkout verified server-side; this is a visitor funnel milestone, not a revenue ledger)

Filter by `funnel_source` for ai_readiness, career_intelligence, business_intelligence, parents, journey, pro, or email. Purchase counts and revenue should be reconciled against Stripe and verified database purchase records, not estimated by this event. The event is sent at most once per step/source/browser tab session, and any repeated event is a funnel milestone, not a transaction count. Consent-denying visitors are not included in this funnel.

Use browser DevTools/GTM Preview or GA4 DebugView to check consent and event receipt before creating conversion actions or running ads. Do not add a duplicate GTM trigger for `leo_funnel_step`. The dedicated browser tests block Google requests and inspect the event queue; they do not simulate or generate real registration or payment activity. Live analytics reporting and property configuration must be verified separately from browser tests.
