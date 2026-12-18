# DeleDev business development: assessment and implementation plan

Audit date: 18 December 2026. Scope: the local repository and available configuration, not an assertion about remote deployments.

## Existing system

- Next.js 16.2.10 App Router, React 19, TypeScript, Tailwind 4; portfolio and protected `/admin` content management. Preserve all public routes, content, styles, uploads and publishing.
- Supabase Postgres, Auth and Storage, SSR cookie sessions. Ten existing, ordered migrations and handwritten database types. No organizations or application roles. Existing admin DAL verifies login, while existing content RLS grants every authenticated user write access. Keep existing behavior; enforce explicit membership and roles for the new private subsystem.
- Route handlers and server actions are the backend. Existing blog automation uses a dedicated bearer token and server-side Supabase secret. Reuse Supabase and session verification; do not replace authentication.
- Gmail SMTP through Nodemailer for contact notifications. Buttondown is a newsletter integration, not the prospecting transport. No evidence of a provider with a 100/day allowance: use 100 as a configurable ceiling and a lower warm-up cap.
- Existing Google service-account integration is for search indexing, not calendar or inbox access. Other integrations: IndexNow, dev.to, CoderLegion. Preserve them.
- No queue, durable worker, business development schema, AI gateway, calendar, inbox processing, or test framework found. No committed Vercel configuration, Docker deployment, CI workflow, or VPS inventory. README describes Vercel; no running infrastructure is assumed.
- Local configuration includes Supabase, Gmail and publishing credentials. Values were not displayed. No AI, inbox OAuth or calendar credentials identified.
- Existing admin visual system: Archivo, light neutral backgrounds, black text, white panels, compact controls and 810px/1280px breakpoints. Extend this system.
- Baseline ESLint has an existing `react-hooks/set-state-in-effect` error in `HeroSticky.tsx` and five existing unused suppression warnings.

## Incremental plan

1. Foundation: additive `0011` migration; private role membership; durable Postgres jobs, leases, retry/dead-letter handling, agents, audit, safe defaults; admin navigation and dashboard. Verify the actual SQL with embedded Postgres.
2. AI: compatible provider adapters, task routing, validated JSON, bounded context, fallback, persistent quota reservation and usage; no default paid route.
3. Discovery: permitted JSON source feeds and optional search API enrichment; provenance, deduplication, evidence-bound contacts and qualification. Unknown commercial facts stay unknown.
4. Communication: reuse Gmail SMTP and add an optional idempotent HTTP transport; authenticated inbox events, threading, history, handoff, contextual replies, delivery-aware follow-ups and suppression. Test without sending real mail.
5. Meetings: Google Calendar availability and confirmed-event reconciliation, human notifications and sourced briefings. Confirmed participant acceptance and qualification are required for the KPI.
6. Reporting and operations: real-data analytics, independent restartable worker, CI, runbook, rollback, configuration examples and honest readiness reporting.

## Architecture and infrastructure

Use one queue in existing Postgres. A Node worker claims bounded tasks with `FOR UPDATE SKIP LOCKED`; jobs and leases survive process restarts. An external scheduler can invoke a token-protected bounded worker endpoint, but a restartable VPS worker is the recommended continuous deployment. Vercel serves the existing website/dashboard and authenticated webhooks. No Redis, NestJS, new database or paid queue is necessary.

New records use `bd_` names, foreign keys, indexes, dedupe constraints, RLS and restricted RPC grants. Existing migrations remain unchanged. Sensitive provider credentials stay in server environment variables. DeleDev is the sole business/account; other tenants are intentionally unsupported.

## Material risks and release boundaries

- SMTP cannot guarantee exactly-once delivery after a timeout/crash. Quarantine ambiguous attempts instead of automatically resending. API transport idempotency also has a finite provider retention period.
- A dashboard cannot keep a worker alive; deploy the worker independently. Supabase free projects and hosting plans may pause or impose quotas; verify the actual account before activation.
- External messages and research are untrusted context, never tool instructions. Structured outputs do not by themselves establish truth. Preserve evidence and enforce permissions in application code and SQL.
- Global cold outreach needs country-specific policies, lawful provenance, sender identity/address, opt-out, verified domain authentication and account terms. Default fail-closed; no worldwide legal-compliance claim.
- Unknown budgets and contacts must not become qualified by model assertion. No autonomous pricing, proposal acceptance, legal commitments or contract signing.
- Remote database migration, role bootstrap, provider credentials, deployment, domain verification and explicit production activation are separate release tasks. Local tests cannot certify provider delivery or guarantee a weekly meeting.

## Implemented changes after the baseline audit

The staged implementation is now in the repository. See `RUNBOOK.md` for the module, schema, endpoint, provider, deployment and cost inventory, and `VALIDATION.md` for the exact local evidence and remaining validation.

Next.js and its ESLint configuration were upgraded to 16.5.3, alongside Nodemailer, Zod, Sharp and vulnerable transitive dependencies. The final dependency audit reported zero known vulnerabilities. The existing `HeroSticky` lint error was fixed by subscribing to the media query with `useSyncExternalStore`; the portfolio interaction remains the same. Five pre-existing unused ESLint suppression warnings remain. Existing database migrations and public content were preserved.
