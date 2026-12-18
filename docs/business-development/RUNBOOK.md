# DeleDev Business Development runbook

## Status and architecture

This repository now contains an integrated Business Development workspace at `/admin/business-development`, a durable Postgres queue, seven registered agents and a separate Node worker. It is **not activated or deployed by this change**. No remote migrations or real prospect emails were executed during development.

See [validation results](VALIDATION.md) for the exact automated checks, runtime checks and remaining live-account verification.

```mermaid
flowchart LR
  Owner[Existing Supabase admin session] --> Dashboard[Existing Next.js admin + BD workspace]
  Dashboard --> API[Role-checked BD API]
  API --> DB[(Existing Supabase Postgres)]
  Sources[Permitted JSON feeds / Brave Search] --> Worker[Restartable Node worker]
  Worker <--> DB
  Worker --> AI[Reviewed AI routes + budget reservations]
  Worker --> Email[Gmail SMTP / optional Resend]
  Gmail[Gmail OAuth polling] --> Worker
  Webhooks[Signed inbox and delivery events] --> DB
  Worker --> Calendar[Google Calendar]
  DB --> Handoff[Private notifications and meeting briefings]
```

The dashboard only polls operational data. Closing it has no effect on workers. Postgres is the only queue. Each task has an idempotency key, lease token, bounded attempts, exponential backoff, scheduled time and execution records. Expired leases are recovered on the next claim; stale owners cannot complete a reclaimed task. Tasks for the same conversation or opportunity are serialized at claim time. Individual HTTP/SMTP operations have timeouts; a five-minute lease bounds recovery. A task may defer without consuming its transient failure allowance when credentials, quota, sending hours or budget are unavailable.

## First installation

1. Back up the existing Supabase database. Apply `supabase/migrations/0011_business_development.sql` **after** migrations 0001–0010. It adds `bd_` objects and does not replace existing tables or policies. Do not replay old seed migrations against production.
2. In the Supabase SQL editor, grant your existing Auth user the owner role. Replace the UUID with your actual user ID; do not create another authentication system:

   ```sql
   insert into public.bd_members(user_id, role)
   values ('YOUR-EXISTING-AUTH-USER-UUID', 'owner');
   ```

   `operator` may pause, take over, manage tasks and mark handoffs read. `viewer` may only inspect records. Only an owner can configure routes, sources, targets and production mode. Membership is deliberately not automatically granted to every existing authenticated user. Manage memberships with a privileged database operator; no public signup is added.
3. Configure server-only environment variables from `.env.local.example`. Keep development and production Supabase projects, email accounts, API keys and signing secrets separate. The worker uses `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`); that key is never sent to the browser. It is a privileged account: restrict the worker host and credentials accordingly.
4. Install with `npm ci`, then run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. `npm run bd:simulate` runs isolated Postgres and mocked-provider tests; it never reads `.env.local` or sends real mail.
5. Start the dashboard normally. Under Business Development → Settings, add at least one permitted feed/search source, configure reviewed AI routes and resume agents in **simulation**. Zero default AI budget means only verified zero-cost routes can run.
6. Run `npm run bd:worker` in a separate terminal/service. A bounded diagnostic is `npm run bd:worker -- --once`; this **does** access the configured database, unlike the simulation tests. Do not point diagnostic workers at production casually.

## Database objects

`bd_members`, `bd_settings`, `bd_agents`, `bd_sources`, `bd_companies`, `bd_contacts`, `bd_opportunities`, `bd_research`, `bd_conversations`, `bd_messages`, `bd_followups`, `bd_meetings`, `bd_providers`, `bd_ai_usage`, `bd_tasks`, `bd_executions`, `bd_workers`, `bd_suppressions`, `bd_notifications`, `bd_audit`, `bd_rate_limits`.

Existing portfolio profile, services and published projects supply DeleDev knowledge. Company/contact/opportunity memory is linked through foreign keys; messages and recent research are loaded before generating replies. Histories over 200 messages or model contexts over 80KB stop automatic work instead of silently discarding history. Research has source URLs and timestamps; contact evidence must include the public email. Evidence-backed budget and an identified buyer/influencer role are hard qualification gates. Qualification recognizes conservative English leadership, procurement and technical/product management titles; unknown titles are disqualified rather than assumed to have buying authority. The score is a transparent deterministic fit score, not a predicted conversion probability or proof of a person's actual authority.

All new tables have RLS. Authenticated users require explicit BD membership to read; writes and privileged RPCs are performed only by the server/worker after authorization. New API writes require same origin and a persisted rate limit. Existing portfolio RLS remains unchanged and should be separately reviewed before enabling public signup or adding unrelated users.

## Sources and discovery

JSON feeds must be legally accessible and explicitly permitted by the source. Add their HTTPS URL in Settings, document your access rights and rate allowance externally, and acknowledge the source-terms check. No browser session scraping, marketplace bypass, arbitrary crawling or paywall access is implemented.

Feed contract (synthetic example, not a real prospect):

```json
{
  "opportunities": [{
    "title": "Backend API integration project",
    "source_url": "https://example.com/project",
    "requirements": "Authenticated API integration between existing business systems.",
    "company": {"name":"Example company","website":"https://example.com","industry":"Software","country":"US","timezone":"America/New_York"},
    "estimated_value_usd": 10000,
    "budget_evidence": "Budget USD 10,000",
    "expires_at": null,
    "contact": {"name":"Example contact","role":"CTO","email":"cto@example.com","source_url":"https://example.com/team","evidence":"CTO: cto@example.com","lawful_basis":"business_interest"},
    "evidence": [{"url":"https://example.com/project","excerpt":"Backend API integration. Budget USD 10,000"}]
  }]
}
```

Budgets, contacts, regions and timezone can be null. Missing budget or decision-maker role prevents qualification and outreach. A supplied budget must match an explicit `USD` or `US$` amount in its literal evidence quotation; a supplied role must appear in the contact evidence. Other currencies are not converted automatically. This is intentionally conservative. Company records deduplicate by domain; opportunities by canonical source URL and normalized company/title fingerprint. Expired opportunities are skipped. Authorized source operators remain responsible for the truth of source data; the system cannot certify that a source listing is not fraudulent.

Optional search: add a source URL such as `https://api.search.brave.com/res/v1/web/search?q=software%20development%20contract%20RFP&count=10`. `BRAVE_SEARCH_API_KEY` is attached only to that exact official host/path. Search results are treated as untrusted evidence; model-extracted opportunities must cite returned URLs and literal excerpts. Model-derived contacts and budgets without matching excerpts are rejected. No search plan is purchased or enabled automatically. Review Brave account pricing/limits before adding a source. Search snippets may be insufficient to qualify a lead; authorized structured feeds usually provide stronger commercial evidence.

Source polling uses the greater of the per-source interval and global discovery interval. A source failure is visible on its record and in the task queue. Retries do not create duplicate leads.

## AI routes and cost controls

Adapters: Groq, OpenRouter, NVIDIA NIM trial, Moonshot/Kimi and OpenAI chat completions. Configure a current model ID, task list, routing priority, request allowance, maximum output, input/output rates and budgets. Environment credentials alone never enable a route. A route needs reviewed terms/pricing timestamps; pricing expires after 30 days. Task routing retains identical context across fallback. Unsupported JSON mode, refusals, truncation, invalid schema and missing usage are failures, not fabricated success.

The gateway reserves conservative input-byte plus maximum-output cost atomically before each request. Both global and provider monthly budgets and daily request caps apply. Successful requests store actual tokens and calculated cost; uncertain or invalid responses retain their reservation until reconciled. Provider health, cooldown and error codes are visible in Settings and usage records. No paid fallback is enabled by default. OpenRouter zero-price routes require `openrouter/free` or a `:free` model. NVIDIA trial routes are blocked in production.

This is an application spending control based on reviewed rates, not a guarantee against a provider changing prices. Also set hard provider-side billing caps and disable automatic top-ups where available. One model per provider route is supported initially; tasks may choose different provider routes, but multiple simultaneous models from the same provider are not yet modeled.

Provider findings and primary sources, reviewed 18 December 2026:

- [Groq OpenAI compatibility](https://console.groq.com/docs/openai) and [rate limits](https://console.groq.com/docs/rate-limits): limits vary by account/model; do not assume unlimited free production use. Confirm your account allowance and applicable model license.
- [OpenRouter free models](https://openrouter.ai/collections/free-models) and [pricing](https://openrouter.ai/pricing): zero-price variants are rate-limited and availability changes. The standard free allowance shown at review was 50 requests/day and 20/minute, with a higher daily allowance after qualifying credit purchases. No credits are purchased here.
- [NVIDIA API trial terms](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf): trial credits are for evaluation; production requires an appropriate subscription. The shipped adapter stays evaluation-only.
- [Kimi pricing](https://platform.kimi.ai/docs/pricing/chat) and [Chat API](https://platform.kimi.ai/docs/api/chat): API billing is usage-based, separate from Kimi memberships. K2 retirement is scheduled for the end of December 2026; select a currently available model instead of using a stale hardcoded default.
- [OpenAI pricing](https://developers.openai.com/api/docs/pricing) and [structured output guidance](https://developers.openai.com/api/docs/guides/structured-outputs): model pricing/compatibility varies; business-rule validation remains necessary. No free production quota is assumed.

## Email, inbox and follow-ups

`BD_EMAIL_PROVIDER=gmail` reuses the existing Gmail SMTP credentials without modifying contact notifications. `resend` selects the optional Resend HTTP adapter. Every prospect draft and outbound attempt is stored. Simulation stores drafts with `simulated` status and never calls a transport.

Gmail does not substantiate the reported 100/day free allowance. [Google's account limits](https://developers.google.com/workspace/gmail/imap/imap-smtp?hl=en) vary by account, and [Workspace limits](https://knowledge.workspace.google.com/admin/gmail/gmail-sending-limits-in-google-workspace) use rolling periods. This app starts with a 100-message ceiling, a 10-message warm-up ceiling and a three-message domain ceiling, evaluated over a rolling 24 hours. The effective ceiling is the smaller of global and warm-up limits. All app-controlled prospect messages and owner notifications count; unrelated mail sent outside this subsystem cannot be counted. Configure headroom below your actual provider allowance. Raise the warm-up ceiling gradually after reviewing real delivery/bounce data; no automatic volume escalation is enabled.

Before sending: a qualified unexpired lead, verified contact role/budget, unsuppressed contact, current conversation version, permitted recipient country, known timezone, weekday sending window, sender readiness, business identity/address and production activation must all pass. Proactive messages also respect the contact gap across conversations. Replies can respond promptly within the sending window and overall caps. An owner may pause or take over any thread. Incoming email invalidates older pending drafts atomically. AI drafts have application-level commitment/header validation; emails and research cannot grant agent permissions or expose secrets. Semantic truth still needs operational review; no prompt-injection defense is perfect.

Gmail inbox polling uses a dedicated OAuth client and refresh token with `gmail.readonly`; Google Calendar uses `calendar.events` and `calendar.freebusy`. Use the narrowest available scopes and a dedicated business account. Never repurpose the indexing service account. Provision the OAuth consent/client and obtain a refresh token through Google's authorized flow outside this app; no OAuth onboarding screen is shipped. The worker polls seven days of mail in five-message pages, deduplicates provider IDs, extracts plain text, and replies only to an existing outgoing Message-ID thread from the expected address. DMARC authentication must be established by Gmail's receiving header. Unmatched/HTML-only mail needs owner review. OAuth revocation/errors are visible in jobs. No Gmail messages are deleted or marked read.

Gmail SMTP acceptance is **not proof of delivery**. Automated follow-ups wait for an authenticated delivery event. Use a verified delivery bridge or an email provider with delivery webhooks; Gmail alone will not synthesize delivered status. Never infer delivery from an absence of bounces. Responses, decline, opt-out, permanent bounce/complaint, takeover and confirmed meetings stop applicable follow-ups. Requested reconnect dates must contain an explicit ISO date quotation; ambiguous timing goes to the owner. Configured intervals select the next interval based on actual follow-up count.

Resend sends with a stable idempotency key and supports native signed delivery/bounce/complaint webhooks. [Idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys) is provider-retention bounded. [Webhook verification](https://resend.com/docs/webhooks/verify-webhooks-requests) checks the exact body, Svix signature and five-minute timestamp tolerance. The Resend native webhook in this app handles delivery events; inbound mail uses Gmail polling or the normalized signed bridge below. Provider terms and account allowances must be reviewed separately.

For the bridge, POST normalized `InboxEvent` JSON to `/api/bd/webhooks/inbox`. Supply a stable `x-bd-id`, Unix-seconds `x-bd-timestamp`, and lowercase hex `x-bd-signature = HMAC-SHA256(secret, id + '.' + timestamp + '.' + rawBody)`. Use a random secret of at least 32 characters. Resend-style signatures do not belong on this bridge. The bridge must authenticate and normalize its upstream provider, including `sender_authenticated`, rather than trusting external email headers blindly. Schema examples are in `lib/bd/conversations.ts`. Replayed event IDs create one durable task. Signed unsubscribe URLs require a POST confirmation or standard one-click unsubscribe POST; GET does not let link scanners unsubscribe users.

If SMTP/API delivery times out or the worker crashes during sending, mark the message `unknown`, pause the conversation and create a handoff. Never retry an unknown send through the task retry button. Reconcile the stable Message-ID or idempotency key in the provider console first. A privileged operator can record the true delivered/sent/cancelled result in the database and audit the evidence; a dedicated reconciliation UI is outstanding. Provider webhooks may arrive before a send record is finalized; those events defer and retry.

## Meetings and handoff

Meeting intent immediately creates a private notification and records `meeting_requested`. In production, the calendar agent obtains verified free/busy data, offers available 30-minute slots and requires a reply in the form `yes 2027-01-12T10:00:00.000Z` using an exact offered UTC time. Availability is rechecked before an idempotent event insert. Ambiguous natural-language selections are clarified; a model cannot assert that a time was accepted.

Calendar reconciliation promotes an event only when the real prospect attendee is accepted and commercial qualification still passes. Proposed slots, booking-link clicks and duplicate events for the same opportunity do not inflate meeting counts. Cancellation or lost acceptance removes the KPI qualification. Briefings contain company/contact/source, commercial evidence, research, previous messages, technical challenges, questions and an agenda. The confirmed-meeting target uses unique qualified conversations with meetings taking place during the Africa/Lagos calendar week, not invitation creation dates.

Pricing, proposals, negotiation, contracts, legal issues, unsupported technical questions, meeting requests and serious failures appear in the private dashboard. Optional `BD_OWNER_EMAIL` sends notifications only after production activation and within the shared app sending ceiling. Owner notification attempts can also have uncertain delivery; in-app records are the source of truth. Global pause stops claims (including notification email); the dashboard continues to show already-created handoffs. Emergency stop cancels pending outbound tasks/drafts/follow-ups. A provider call already in flight may complete; emergency stop cannot recall an email or invitation already accepted by a provider.

## API inventory

| Endpoint | Purpose / authentication |
| --- | --- |
| `GET /api/bd` | Private dashboard snapshot, filters and paginated leads; BD member session |
| `POST /api/bd` | Validated settings, source/route controls, discovery, task retry/cancel, takeover/resume, handoffs and lead closure; same-origin owner/operator session |
| `POST /api/bd/worker` | One bounded worker tick; dedicated `BD_WORKER_TOKEN` bearer, minimum 32 characters |
| `POST /api/bd/webhooks/inbox` | Normalized inbox/delivery events; HMAC bridge signature and timestamp |
| `POST /api/bd/webhooks/resend` | Native Resend delivery/bounce/complaint events; Svix signature |
| `GET/POST /api/bd/unsubscribe` | Signed confirmation / suppression, no login required |

The worker token cannot edit settings or use the portfolio publishing route. The inbox webhook cannot select arbitrary tasks: only validated events enter the inbox processor. Public task enqueue and public AI endpoints are not exposed.

## Worker deployment

Keep Vercel for the existing application if that is the actual deployment. Use an existing Linux VPS/container for the worker. No new paid service is required by the code. An illustrative systemd unit is supplied at `deploy/deledev-bd-worker.service`; install into your own service manager after replacing paths and creating a restricted user. Use Node 24 LTS and `npm ci` (tsx is required, so do not omit development dependencies in this source-based worker deployment). Store environment variables in a root-owned `/etc/deledev/bd.env`, readable by the service group, outside the repository. The dashboard and worker must point to the same production database.

```bash
npm ci
npm run build
sudo systemctl enable --now deledev-bd-worker
sudo systemctl status deledev-bd-worker
sudo journalctl -u deledev-bd-worker --since today
```

If there is no always-on host, an authenticated external scheduler can POST `/api/bd/worker`. Verify the hosting plan's permitted execution time, scheduling frequency and concurrent invocation limits. A single scheduler tick is not equivalent to a continuously deployed worker; do not assume an unavailable free Vercel cron allowance. No scheduler or VPS is provisioned by this change.

Health: inspect the heartbeat, pending/retry/dead tasks, provider cooldowns, unknown sends and notification backlog. Only report “running” after the worker is deployed and recent heartbeats appear. For process failures, systemd restarts the worker. For provider/configuration failures, jobs defer or become visible dead letters; fix configuration and retry eligible tasks. Retry deliberately excludes send tasks. Audit records contain control actions without provider secrets; avoid logging raw email bodies or authentication headers on the host.

Retention maintenance runs daily when the worker scheduler is active. After the configured retention period it removes old message bodies, research reports and meeting briefings, redacts completed inbound task bodies and pauses expired conversation memory. Source provenance, dedupe identifiers, qualification/KPI records and suppressions remain. Contact identity and suppression data need a separate privacy/deletion process; general-purpose subject-access/export/erasure tooling is outstanding. Use database backups and restrict access to old backups according to your retention policy.

## Production activation

Complete provider-account testing and domain verification with your own addresses first. Development tests never send real prospect emails. Add only countries whose source/consent rules you have reviewed, configure your real postal address and verified sender, and keep the warm-up limit low. Set `BD_PRODUCTION_ENABLED=true` on the deployed server and worker. In the owner dashboard, select Production and type `ENABLE_PRODUCTION`, then save. Simulation drafts stay simulated; they are never silently turned into live sends. A controlled new job or source run is necessary to prepare live outreach. Do not remove suppression records to reactivate unsubscribed contacts.

For an emergency, use Emergency stop, disable the deployment activation flag and stop the worker service if necessary. After diagnosis, an owner can use the separate **Clear emergency stop** action. This leaves the system paused; **Resume** is a separate decision. Saving other settings cannot clear a stop, including when a stale settings form is submitted. Cancelled communications do not automatically restart.

## Rollback

First disable production and stop the worker/scheduler. Revert the application commit if needed; the new tables are isolated and can remain for recovery. If you must remove the schema, export the `bd_` data first, then review and run `supabase/rollback/0011_business_development.sql`. That script intentionally destroys only the new subsystem's data. It cannot restore emails already sent, calendar invitations, or removed retained bodies. Restore those from an appropriate backup/provider record where possible.

## Operating costs and known limits

No additional queue/database subscription is introduced. Infrastructure cost is incremental usage on your existing Supabase/VPS/Vercel plan; actual account capacity and contractual terms were not accessible from the local repository. Reviewed free AI routes can operate at zero model cost within their account quotas; paid model routes remain disabled unless explicitly configured. For a paid route, estimate `input tokens × input USD/1M + output tokens × output USD/1M`; the dashboard tracks model cost, not external search/email/hosting fees. Brave and optional Resend are opt-in accounts with separately reviewed pricing. This change purchases nothing.

Implemented and locally tested: database/RLS, durable queue/recovery, gateway/fallback/budgets, feed/search discovery validation, deterministic qualification, evidence-based research synthesis, simulated outreach, thread memory/contextual replies, hard handoff, suppression, follow-up policy, meeting acceptance logic, admin API/UI, and reporting calculations.

Implemented but awaiting credentials/setup: deployed migration and owner membership; reviewed discovery sources and current AI routes; Gmail inbox OAuth; Calendar OAuth/calendar ID; optional Resend/webhook bridge; private owner notification email; domain configuration and country policies; hosted worker monitoring. Integration adapters have not been validated against your live provider accounts.

Implemented but awaiting explicit activation: live prospect sending and calendar invitations. Defaults remain paused simulation and zero AI budget. No claim is made that the system is currently operating on the internet or that one meeting/week is guaranteed.

Not yet implemented: OAuth onboarding UI, dedicated provider-delivery reconciliation UI, rich HTML email/attachments, marketplace-specific authenticated connectors, universal procurement adapters, independent company-website crawling/contact enrichment, periodic commercial revalidation of already-discovered leads, multiple simultaneous model configurations per provider, automatic marketing experiments or strategy changes, predictive conversion models, general privacy export/erasure tooling, multi-tenant organizations, billing reconciliation against provider invoices, and a certified country-by-country legal policy engine. Research currently synthesizes supplied source evidence, and rediscovery deduplicates existing opportunities rather than refreshing their commercial facts. These require additional work or account-specific verification; they are not represented as operational features.
