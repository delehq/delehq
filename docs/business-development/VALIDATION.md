# Business Development validation

Verified locally on 18 December 2026, using Node 24.14.1 and Next.js 16.5.3. This records implementation evidence, not a production certification. No remote migration, deployment, provider purchase, real prospect email or calendar invitation was performed.

## Automated results

| Check | Result | Scope |
| --- | --- | --- |
| `npm test` | 38 passed, 0 failed | Policies, actual migration SQL/RLS/RPCs, queue recovery, mocked AI/email/calendar and an integrated simulation workflow |
| `npm run typecheck` | Passed | Repository TypeScript |
| `npm run lint` | Passed with five existing warnings | No errors; warnings are unused suppressions in existing blog/work detail pages |
| `npm run build` | Passed | Optimized Next.js production build, existing routes plus the new dashboard and APIs |
| `npm run test:ui` | 6 passed | Actual BD component and stylesheet in a browser harness at 1440px and 390px |
| `npm audit --audit-level=low` | 0 vulnerabilities | Installed dependency tree at verification time |
| `git diff --check` | Passed | Patch whitespace |

The CI workflow repeats installation, lint, type checking, backend tests, browser tests and build with placeholder configuration and production disabled. It has not been run on the remote CI service during this session.

## Backend coverage

`tests/bd/database.test.ts` applies migration 0011 to isolated PGlite Postgres with test-only Supabase Auth roles. It verifies paused simulation defaults, seven agent registrations, idempotent jobs, leases and recovery, RLS and privileged RPC denial, AI spending reservations, atomic inbound history and draft invalidation, human handoff, suppression, duplicate-send prevention, sending ceilings, persisted API limits, emergency controls and stale settings writes. Interrupted sends become unknown and pause their thread even when the last worker attempt is exhausted. The rollback is executed only in the isolated database and preserves an unrelated table.

`tests/bd/ai.test.ts` uses mocked HTTP responses. It verifies identical-context fallback, structured-output validation, refusal/truncation/missing-usage rejection, provider failures, conservative reservations and exhausted-budget deferral without a provider call.

`tests/bd/policy.test.ts` covers hard qualification, canonical dedupe, literal contact/budget evidence, human-only commercial boundaries, outgoing validation, SSRF rejection, signed bridge tampering/timestamps, inbox normalization, exact meeting consent, accepted qualified meetings, retry backoff and simulation refusing transport calls.

`tests/bd/email.test.ts` injects a mocked Resend transport and checks threading, opt-out headers, stable idempotency and failure propagation. Its SQL-backed delivery lifecycle checks early-event deferral, follow-up dedupe and permanent-bounce suppression. A later delivered event cannot revive a bounced message.

`tests/bd/meetings.test.ts` uses a mocked Google Calendar client with the real SQL store. Missing availability prevents an invitation; an unaccepted event does not count, accepted qualified attendance produces the briefing/KPI, and cancellation removes it.

`tests/bd/workflow.test.ts` runs the real worker and SQL through discovery ingestion, research, qualification, simulated outreach, matched inbound history, contextual reply and a pricing/legal handoff. Only source input, portfolio HTTP and AI responses are mocked. It verifies dedupe, retrieval of previous inbound/outbound context and zero sent messages. It does not contact a discovery website or validate a real listing.

## Browser and runtime coverage

The six browser tests cover section navigation, empty/error states, mutations reporting failure, responsive overflow, settings defaults, stale/delayed/failed thread loads, production-held state, emergency-stop preservation with unsaved settings, and attention needs in the phone's first viewport. Synthetic fixtures are explicitly labelled. The harness uses a simplified shell and Arial fallback; it does **not** establish end-to-end coverage of the authenticated Next.js admin shell or its live data. An independent Impeccable reviewer inspected desktop/phone captures and accepted the four targeted UI fixes; this was a scoped UI verdict.

A local production server also returned these expected results, without database mutations:

| Request | Observed result |
| --- | --- |
| Unauthenticated `GET /api/bd` | 401 |
| Cross-origin `POST /api/bd` | 403 |
| Same-origin unauthenticated `POST /api/bd` | 401 |
| Worker POST with invalid token while unconfigured | 503 |
| Unsigned inbox and Resend webhook POSTs while unconfigured | 503 |
| Invalid unsubscribe GET | 400 |
| Unauthenticated BD dashboard | 307 to `/admin/login` |

## Remaining release evidence

Before activation, apply and verify the migration in the intended Supabase environment, grant the actual owner membership, configure reviewed sources/models, and test using your own email/calendar accounts. Verify sender authentication/alignment, real delivery and bounce webhooks, Gmail thread authentication, calendar permissions/acceptance, provider quotas/pricing, and worker restart/heartbeat monitoring on the actual host. Confirm backups, data retention and country policies for the intended recipients.

Local tests do not establish deliverability, account-specific API compatibility, legal clearance, continuous uptime or weekly meeting results. The current implementation's deferred features and operating costs are listed in `RUNBOOK.md`. Defaults remain paused simulation; production requires both deployment and owner activation.
