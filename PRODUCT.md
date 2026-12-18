# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The public site presents Ayodele John's software engineering work and services. Its protected admin lets the owner manage portfolio content. The Business Development extension serves DeleDev alone: the owner monitors autonomous work and takes over commercial or sensitive conversations. Its private membership supports owner, operator and viewer roles.

## Product Purpose

Preserve the portfolio and content administration while adding an evidence-based opportunity pipeline. The requested business outcome is at least one qualified, confirmed meeting each week. This is a target, not a promise or a claim of current results. The default minimum project value is USD 5,000.

## Operating Context

The owner reviews pipeline, conversations, worker activity, meetings and settings inside `/admin/business-development`. Pricing, proposals, negotiation, contracts, legal issues and unsupported technical decisions require human handoff. The confirmed-meeting measure requires a qualified opportunity and real attendee acceptance for a meeting taking place in the Africa/Lagos calendar week.

The existing Next.js application, Supabase authentication/database/storage, portfolio publishing and contact notifications remain the host system. A separate durable worker must be deployed to perform background work; opening the dashboard does not run it continuously.

## Capabilities and Constraints

The repository implements source discovery, evidence-bound qualification and research, model routing and spending limits, drafts, threaded communication, owner takeover, follow-up policy, calendar reconciliation, private handoffs and reporting. Missing commercial facts remain unknown. No model assertion substitutes for contact, budget, delivery or attendance evidence.

Defaults are paused simulation with zero AI budget. Simulation drafts do not send prospect email or calendar invitations. Production requires deployment configuration and explicit owner activation; choosing Production alone does not establish readiness. Emergency stop cancels pending communications, and clearing the stop does not restart cancelled work. An in-flight provider action may already have completed.

Local implementation and tests do not establish a live operational platform. Database deployment and owner membership, reviewed sources/models, provider credentials and account testing, domain/country policies, inbox/calendar setup and hosted worker monitoring remain deployment tasks. Live sending and invitations require explicit activation. OAuth onboarding, dedicated uncertain-delivery reconciliation and general privacy export/erasure tooling are among the documented remaining capabilities; see the runbook for the complete boundary.

## Brand Commitments

Preserve the existing Ayodele John/DeleDev identity, public portfolio, admin structure and Supabase integration. The Business Development surface extends the incumbent admin design. Claims, source evidence and operational status must be truthful.

## Evidence on Hand

- [Assessment](docs/business-development/ASSESSMENT.md): repository baseline, incremental architecture and release boundaries, dated 18 December 2026.
- [Runbook](docs/business-development/RUNBOOK.md): controls, activation, deployment, rollback and known limits.
- [Surface contract](.impeccable/business-development.md): the approved Operate direction for the extension.
- Six browser component tests passed at 1440px and 390px using synthetic data. This evidence covers the component harness, not the complete authenticated shell, provider accounts or a production deployment.

No live meeting results, delivery performance, customer proof or operating deployment are established by these local artifacts. No raster assets ship with this extension.

## Product Principles

- Show real work, evidence, unknowns and activation state before decorative analytics.
- Keep autonomous work within explicit permissions, budgets and verified source facts.
- Let the owner pause, stop and take over, with human control over commitments.
- Preserve the existing site and infrastructure through additive changes.
- Separate implemented capability, tested behavior and operational readiness.
