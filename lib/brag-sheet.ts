export type BragMetric = {
  value: string;
  label: string;
  context: string;
};

export type BragInlineList = {
  title: string;
  items: string[];
};

export type BragPanel = {
  label: string;
  items: string[];
};

export type BragSection = {
  id: string;
  index: string;
  title: string;
  paragraphs: string[];
  flowSteps?: string[];
  inlineList?: BragInlineList;
  panel?: BragPanel;
};

export type BragTopic = {
  slug: string;
  index: string;
  title: string;
  shortSummary: string;
  seoDescription: string;
  readTimeMinutes: number;
  tags: string[];
  metrics: BragMetric[];
  sections: BragSection[];
  stack: string[];
  updatedAt: string;
};

export type BragProject = {
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  domain: "SaaS" | "FinTech" | "AI & Automation" | "Infrastructure" | "Healthcare" | "Business Software";
  role: string;
  timeline: string;
  year: number;
  description: string;
  seoDescription: string;
  liveUrl?: string;
  repoUrl?: string;
  caseStudySlug?: string;
  highlights: string[];
  topics: BragTopic[];
  updatedAt: string;
};

export const BRAG_SHEET_SUMMARY_METRICS: BragMetric[] = [
  {
    value: "+30%",
    label: "Session duration lift",
    context: "Personalized discovery ranking at Sonaroid Energy",
  },
  {
    value: "-20%",
    label: "Churn reduction",
    context: "ML-powered recommendations shipped at ToksNet Africa",
  },
  {
    value: "-25%",
    label: "Deployment time cut",
    context: "Monolith-to-microservices migration on Docker & Kubernetes",
  },
  {
    value: "5+",
    label: "Production systems",
    context: "Multi-tenant SaaS, FinTech ledgers, AI ops & cloud platforms",
  },
];

export const BRAG_PROJECTS: BragProject[] = [
  {
    slug: "appointless",
    index: "01",
    name: "Appointless",
    subtitle: "Multi-Tenant Booking, Storefront & Marketplace SaaS",
    domain: "SaaS",
    role: "Full Stack Engineer (End-to-End Owner)",
    timeline: "2026",
    year: 2026,
    description:
      "Multi-tenant SaaS platform that turns a service professional's catalog into a branded booking website, online storefront, and marketplace checkout. Designed and built end-to-end across the Next.js storefront and provider dashboard, NestJS GraphQL/PostgreSQL API, Redis worker fleet, and server-enforced staff admin console.",
    seoDescription:
      "Engineering brag sheet for Appointless: multi-tenant subdomain & custom-domain routing, same-origin BFF proxy security, timezone-aware booking locks, marketplace payments ledger, and Redis worker infrastructure.",
    liveUrl: "https://appointless.com/",
    caseStudySlug: "appointless",
    highlights: [
      "Path, subdomain, and verified custom-domain tenant routing",
      "Server-verified timezone availability engine preventing double bookings",
      "Marketplace checkout ledger isolated from provider SaaS subscriptions",
      "Same-origin Next.js BFF proxy with route allowlisting & cookie refresh",
    ],
    updatedAt: "2026-11-15",
    topics: [
      {
        slug: "multi-tenancy-and-bff",
        index: "01",
        title: "Multi-Tenant Routing & Same-Origin BFF Security",
        shortSummary:
          "Tenant resolution across /book/slug, subdomains, and verified custom domains paired with an allowlisted Next.js Backend-for-Frontend proxy.",
        seoDescription:
          "How Appointless resolves multi-tenant storefronts across paths, subdomains, and verified custom domains while isolating API credentials behind a same-origin Next.js BFF proxy.",
        readTimeMinutes: 6,
        tags: ["Multi-Tenancy", "BFF Proxy", "Next.js", "Edge Security"],
        updatedAt: "2026-11-15",
        metrics: [
          {
            value: "3 Modes",
            label: "Tenant routing",
            context: "Path (/book/slug), wildcard subdomain, and verified custom domain",
          },
          {
            value: "0 Exposed",
            label: "Browser API tokens",
            context: "Tokens stay in HTTP-only cookies behind same-origin proxy",
          },
          {
            value: "3 Themes",
            label: "Branded storefront engine",
            context: "Classic, Modern, and Elegant themes with dynamic OG cards",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Every service professional on Appointless expects a public booking site that feels like their own brand—without needing to deploy code or manage SSL certificates. At the same time, the provider dashboard and internal staff console communicate with a privileged NestJS GraphQL and REST backend that must never leak session tokens or internal endpoints to browser JavaScript.",
              "This architecture solves both problems together: deterministic multi-tenant routing at the edge for public storefronts, paired with a strict same-origin Backend-for-Frontend (`BFF`) layer in Next.js that mediates every authenticated mutation and query.",
            ],
            flowSteps: [
              "Incoming Host / Path",
              "Tenant Resolver",
              "Theme & OG Hydration",
              "Same-Origin BFF Proxy",
              "Allowlist & Origin Check",
              "NestJS + PostgreSQL",
            ],
          },
          {
            id: "tenant-resolution",
            index: "01",
            title: "Path, Subdomain & Custom-Domain Resolution",
            paragraphs: [
              "A single storefront rendering pipeline serves three addressing schemes: path-based URLs (`/book/:slug`), platform subdomains (`:slug.appointless.com`), and provider-owned custom domains (`bookings.brand.com`). Incoming requests normalize the `Host` header, strip ports, and map custom domains only after DNS ownership verification is persisted in PostgreSQL.",
              "Downstream data loaders always receive a canonical `tenantId` rather than trusting client-supplied slugs or headers. Every database query in the booking and storefront layers scopes reads and writes to that resolved tenant boundary.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Canonical tenant identity is resolved once per request before entering storefront loaders, eliminating cross-tenant parameter tampering.",
                "Custom domains remain inactive until explicit verification succeeds, preventing domain hijacking or dangling host records.",
                "Each storefront dynamically generates tenant-branded Open Graph images so shared booking links carry the professional's identity and palette.",
                "Three structured themes (`Classic`, `Modern`, `Elegant`) share one semantic token contract so new templates require zero backend schema changes.",
              ],
            },
          },
          {
            id: "same-origin-bff",
            index: "02",
            title: "Same-Origin BFF Proxy & Route Allowlisting",
            paragraphs: [
              "Instead of exposing the upstream NestJS API directly to client bundles with bearer tokens in `localStorage`, browser requests hit a same-origin Next.js proxy boundary. The proxy validates the request origin, matches the destination against an explicit route allowlist, and attaches credentials strictly on the server side.",
              "When an access token nears expiry or returns `401`, the proxy executes a single server-side session cookie refresh and transparently retries the upstream call before returning to the browser.",
            ],
            inlineList: {
              title: "BFF SECURITY BOUNDARY ENFORCES:",
              items: [
                "`Origin` / `Referer` validation on state-changing requests to neutralize cross-site request forgery.",
                "Explicit route allowlist rejecting arbitrary path traversal or undocumented internal admin paths.",
                "HTTP-only, `SameSite` session cookies keeping raw auth tokens unreadable from client scripts.",
                "Centralized cookie refresh flow eliminating duplicate refresh storms across concurrent UI queries.",
              ],
            },
            panel: {
              label: "KEY COMPONENTS",
              items: [
                "`Next.js Route Proxy`: Same-origin gateway validating origin headers, allowlisted upstream paths, and cookie transport.",
                "`Session Refresh Coordinator`: Rotates expired access cookies server-side and forwards refreshed `Set-Cookie` headers cleanly.",
                "`Cloudflare OpenNext Runtime`: Runs edge-adjacent rendering and proxy logic with predictable cold-start latency.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Appointless ships one unified Next.js codebase powering custom-domain booking storefronts, the provider dashboard, and authenticated API transport without leaking upstream topology or tokens into client code.",
              "Because tenant identity and auth boundaries are enforced uniformly at the server layer, adding new storefront features—such as the integrated online product shop—inherited full multi-tenant isolation and CSRF protection out of the box.",
            ],
          },
        ],
        stack: [
          "Next.js",
          "TypeScript",
          "NestJS",
          "GraphQL",
          "PostgreSQL",
          "Prisma",
          "Cloudflare OpenNext",
          "HTTP-Only Sessions",
        ],
      },
      {
        slug: "booking-engine-and-marketplace-payments",
        index: "02",
        title: "Timezone-Aware Booking Engine & Marketplace Payments Ledger",
        shortSummary:
          "Server-authoritative slot calculation preventing double bookings, coupled with signed marketplace payment webhooks and an isolated ledger.",
        seoDescription:
          "Deep dive into Appointless's timezone-aware booking availability engine, server-rechecked slot locks, signed payment webhooks, fee/commission calculation, and ledger isolation.",
        readTimeMinutes: 7,
        tags: ["Scheduling", "Payments Ledger", "Webhooks", "PostgreSQL"],
        updatedAt: "2026-11-15",
        metrics: [
          {
            value: "Server-Locked",
            label: "Availability verification",
            context: "End times & overlaps recomputed server-side on every booking",
          },
          {
            value: "2 Ledgers",
            label: "Financial isolation",
            context: "Marketplace client payments separated from SaaS subscriptions",
          },
          {
            value: "Idempotent",
            label: "Signed webhook retries",
            context: "Cryptographically verified payment events with safe replay",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Scheduling platforms fail in two subtle ways: timezone drift that exposes ghost slots across daylight-saving or international boundaries, and race conditions where two clients submit the same slot milliseconds apart. Marketplace payments add a third risk—mixing client checkout funds, platform commissions, and the professional's own SaaS subscription billing.",
              "Appointless treats both scheduling and money movement as server-authoritative state machines backed by PostgreSQL invariants.",
            ],
          },
          {
            id: "availability-engine",
            index: "01",
            title: "Timezone-Aware Availability & Server-Computed End Times",
            paragraphs: [
              "Providers configure recurring weekly working hours, buffer windows, and explicit blocked dates in their local IANA timezone. Available slots are projected dynamically from those rules minus existing confirmed or held bookings.",
              "At checkout time, the client submits only the selected service IDs and start timestamp. The server independently reloads service durations, computes the authoritative `endAt` timestamp, and re-verifies zero overlap against the provider's schedule before committing the reservation.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Never trust client-submitted appointment end times or price totals—both are recomputed from canonical service records on the server.",
                "Store canonical timestamps in UTC alongside the provider's IANA timezone so recurring rules survive DST transitions cleanly.",
                "Re-check blocked dates, weekly schedule bounds, and concurrent bookings atomically inside the write path to prevent double-booking races.",
              ],
            },
          },
          {
            id: "marketplace-ledger",
            index: "02",
            title: "Marketplace Checkout, Signed Webhooks & Commission Accounting",
            paragraphs: [
              "Client bookings and online shop orders flow through a dedicated marketplace checkout pipeline. Each payment record decomposes gross charge, gateway processing fees, platform commission, and net provider settlement into explicit ledger entries rather than a single mutable balance column.",
              "Webhook handlers verify cryptographic signatures before parsing payloads and apply idempotent state transitions so retried or out-of-order gateway deliveries never double-credit settlements or duplicate order confirmations.",
            ],
            inlineList: {
              title: "SEPARATION OF FINANCIAL DOMAINS:",
              items: [
                "`Marketplace Ledger`: Tracks client booking payments, product orders, fees, commissions, and settlement status.",
                "`Subscription Billing`: Tracks the service professional's recurring Appointless plan independently.",
                "`Webhook Processor`: Verifies signatures, deduplicates delivery IDs, and routes retries safely.",
              ],
            },
            panel: {
              label: "TRADEOFFS & GUARANTEES",
              items: [
                "Keeping marketplace payments separate from provider SaaS billing ensures a subscription renewal issue never freezes client booking settlements or corrupts reconciliation.",
                "Order management for physical/digital shop items shares the same signed webhook and ledger primitives as appointment payments.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Service professionals can accept paid appointments and sell products from one storefront with confidence that double bookings, tampered durations, and duplicate payment webhooks are blocked at the data layer.",
            ],
          },
        ],
        stack: [
          "NestJS",
          "PostgreSQL",
          "Prisma",
          "GraphQL",
          "Signed Webhooks",
          "Payment Ledger",
          "TypeScript",
        ],
      },
      {
        slug: "queues-rbac-and-edge-delivery",
        index: "03",
        title: "Redis Workers, Server-Enforced RBAC & Edge Deployment",
        shortSummary:
          "Asynchronous Redis notification queues, a separate staff admin console with server-side RBAC and audit logs, and full CI testing.",
        seoDescription:
          "How Appointless decouples notifications into Redis-backed workers, enforces role-based access control and audit logging across a dedicated staff console, and ships with Vitest, Jest, Playwright, and Docker.",
        readTimeMinutes: 5,
        tags: ["Redis Queues", "RBAC", "Audit Logs", "Playwright", "Docker"],
        updatedAt: "2026-11-15",
        metrics: [
          {
            value: "Async",
            label: "Redis worker fleet",
            context: "Email & in-app notifications decoupled from request latency",
          },
          {
            value: "Server RBAC",
            label: "Admin enforcement",
            context: "Moderation, settlements & team roles audited on every mutation",
          },
          {
            value: "3 Test Layers",
            label: "Automated quality gate",
            context: "Vitest, Jest, and Playwright E2E coverage across core flows",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "A multi-tenant marketplace needs two operational capabilities beyond the customer UI: fast, non-blocking notifications when bookings or orders occur, and a secure internal staff console to handle onboarding, website moderation, settlements, and platform analytics without relying on frontend-only permission checks.",
            ],
          },
          {
            id: "redis-workers",
            index: "01",
            title: "Redis-Backed Queues & Notification Workers",
            paragraphs: [
              "Booking confirmations, schedule updates, and order receipts are enqueued onto Redis-backed job queues rather than dispatched synchronously inside GraphQL resolvers. A dedicated worker process drains queues with bounded retries so slow SMTP/email APIs never stall checkout responses.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Decoupled transactional booking commits from notification delivery so transient email failures never roll back valid bookings.",
                "Unified email and in-app notification payloads under typed job schemas for consistent retries and observability.",
              ],
            },
          },
          {
            id: "staff-rbac",
            index: "02",
            title: "Dedicated Staff Console, Server RBAC & Audit Logging",
            paragraphs: [
              "Internal operations live in a dedicated admin console covering user onboarding, storefront moderation, settlement oversight, content publishing, and team access management. Every sensitive resolver validates role permissions on the server and writes an immutable audit log entry recording actor, action, target entity, and timestamp.",
            ],
            panel: {
              label: "VERIFICATION & DEPLOYMENT",
              items: [
                "Automated unit, integration, and end-to-end verification using Vitest, Jest, and Playwright.",
                "Containerized local development stack via Docker so PostgreSQL, Redis, API, and workers boot identically across machines.",
                "Frontend deployed on Cloudflare via OpenNext for low-latency global delivery.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Operational tasks—settlement reviews, storefront moderation, and notification retries—run predictably with clear audit trails, while customer booking flows stay fast and resilient under load.",
            ],
          },
        ],
        stack: [
          "Redis",
          "NestJS Workers",
          "Server RBAC",
          "Audit Logs",
          "Vitest",
          "Jest",
          "Playwright",
          "Docker",
          "Cloudflare",
        ],
      },
    ],
  },
  {
    slug: "sonaroid",
    index: "02",
    name: "Sonaroid Energy",
    subtitle: "African Energy Market Intelligence & FinTech Subscription Platform",
    domain: "FinTech",
    role: "Lead Backend Engineer",
    timeline: "Jan 2026 – Present",
    year: 2026,
    description:
      "Lead backend architecture for Africa's energy market intelligence platform—serving near-real-time industry news, verified datasets, reports, and interactive infographics to investors and enterprise teams. Built the NestJS/TypeScript core, multi-currency billing & FX-rate locking engine, contributor earnings/payout state machine, a discovery recommendation engine that lifted session duration by 30%, a satellite observation research service, a grounded energy intelligence assistant, and reliable automated news ingestion.",
    seoDescription:
      "Sonaroid engineering experience: multi-currency billing, personalized discovery, Google Earth Engine satellite research, hybrid RAG and local AI inference, and automated energy-news ingestion.",
    liveUrl: "https://sonaroid.io/",
    caseStudySlug: "sonaroid",
    highlights: [
      "+30% average session duration from personalized discovery engine",
      "Multi-currency subscriptions with location pricing, VAT & FX locking",
      "Dual-gateway Paystack & Flutterwave auto-renewal via saved authorizations",
      "Auditable NEW → PROCESSING → APPROVED → PAID_OUT creator payout workflow",
      "Google Earth Engine multi-sensor satellite research and solar-resource analytics",
      "Hybrid RAG with pgvector, full-text retrieval, neural reranking and grounded citations",
      "Automated energy news ingestion, structured AI classification and deduplication",
    ],
    updatedAt: "2027-01-02",
    topics: [
      {
        slug: "multi-currency-billing-and-fx-locking",
        index: "01",
        title: "Multi-Currency Subscriptions, VAT & FX-Rate Locking",
        shortSummary:
          "Location-aware pricing, VAT computation, FX-rate locking against volatility, and saved-card auto-renewal across Paystack and Flutterwave.",
        seoDescription:
          "Architecture of Sonaroid's multi-currency subscription billing platform in NestJS and TypeScript: regional pricing, VAT computation, FX-rate locking, and Paystack/Flutterwave auto-renewal.",
        readTimeMinutes: 7,
        tags: ["FinTech", "Multi-Currency", "Paystack", "Flutterwave", "NestJS"],
        updatedAt: "2026-10-20",
        metrics: [
          {
            value: "3 Tiers",
            label: "Entitlement matrix",
            context: "Free, Premium & Enterprise quotas, downloads, and ad-free rules",
          },
          {
            value: "2 Gateways",
            label: "Payment redundancy",
            context: "Paystack & Flutterwave with saved card authorization renewals",
          },
          {
            value: "FX-Locked",
            label: "Volatility protection",
            context: "Quoted exchange rates locked per checkout & billing cycle",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Sonaroid serves analysts, energy executives, and institutional investors across multiple African and international jurisdictions. Billing subscribers in emerging and international markets introduces three real engineering hazards: regional tax/VAT variance, exchange-rate swings between quote and settlement, and payment gateway reliability across local vs. international cards.",
              "I architected a NestJS and TypeScript subscription platform that abstracts gateway specifics behind a clean billing domain while enforcing strict tier entitlements across web and React Native clients.",
            ],
            flowSteps: [
              "Geo & Plan Quote",
              "VAT + FX Rate Lock",
              "Gateway Routing (Paystack / Flutterwave)",
              "Saved Auth Token",
              "Entitlement Activation",
            ],
          },
          {
            id: "pricing-fx-vat",
            index: "01",
            title: "Location-Based Pricing, VAT Computation & FX-Rate Locking",
            paragraphs: [
              "When a user initiates an upgrade or renewal, the billing engine resolves regional pricing rules, computes applicable VAT as a separate line item, and creates a short-lived FX rate lock anchored to the checkout session. Downstream settlement reconciles against the locked quote rather than live spot rates, eliminating discrepancies when a webhook settles minutes later.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Persist base currency, display currency, locked FX rate, and VAT breakdown on every invoice record for clean financial auditing.",
                "Lock exchange rates at quote creation with bounded TTLs so neither the customer nor the business absorbs unexpected FX drift mid-checkout.",
                "Enforce plan entitlements (view limits, dataset download quotas, ad-free access, Enterprise Workspace access) centrally on every resource endpoint.",
              ],
            },
          },
          {
            id: "dual-gateway-renewal",
            index: "02",
            title: "Dual-Gateway Auto-Renewal (Paystack & Flutterwave)",
            paragraphs: [
              "Both Paystack and Flutterwave are integrated behind a unified payment adapter interface. On initial card payment, reusable card authorization tokens are stored securely (never raw PAN/CVV data) to power scheduled recurring renewals, upgrades, and grace-period retries.",
              "Companion React Native screens consume the exact same REST/GraphQL subscription and payment endpoints so mobile and web billing states stay strictly consistent.",
            ],
            panel: {
              label: "KEY COMPONENTS",
              items: [
                "`BillingQuoteService`: Resolves geo-tier pricing, VAT rules, and time-bounded FX locks.",
                "`PaymentGatewayAdapter`: Normalizes checkout initialization, webhook verification, and saved-card charge calls across Paystack and Flutterwave.",
                "`EntitlementGuard`: Evaluates active tier, quota counters, and Enterprise Workspace flags on every protected API call.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Sonaroid operates resilient multi-currency recurring billing across web and React Native without coupling core subscription logic to a single regional processor—making expansion into new territories a configuration change rather than a rewrite.",
            ],
          },
        ],
        stack: [
          "NestJS",
          "TypeScript",
          "Paystack",
          "Flutterwave",
          "FX Rate Locking",
          "VAT Engine",
          "React Native",
          "REST & GraphQL",
        ],
      },
      {
        slug: "contributor-earnings-ledger-and-payouts",
        index: "02",
        title: "Creator Earnings Ledger & Auditable Withdrawal State Machine",
        shortSummary:
          "Per-event payout multiplier accounting, available-balance ledgering, and a strict NEW → PROCESSING → APPROVED → PAID_OUT withdrawal workflow.",
        seoDescription:
          "How Sonaroid's contributor marketplace computes creator earnings with per-event payout multipliers and executes auditable withdrawals through a strict 4-state payout workflow.",
        readTimeMinutes: 6,
        tags: ["Earnings Ledger", "State Machine", "Payouts", "Auditability"],
        updatedAt: "2026-10-20",
        metrics: [
          {
            value: "4 States",
            label: "Withdrawal state machine",
            context: "NEW → PROCESSING → APPROVED → PAID_OUT with audit trail",
          },
          {
            value: "Per-Event",
            label: "Multiplier accounting",
            context: "Dataset & report consumption translated into ledger entries",
          },
          {
            value: "Zero Drift",
            label: "Available-balance math",
            context: "Holds & payouts derived cleanly from immutable ledger lines",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Sonaroid's contributor marketplace lets industry analysts publish verified energy datasets and reports and earn revenue based on platform engagement. Paying real money out to contributors demands accounting rigor: an editable `balance` integer on a user row inevitably drifts under concurrent withdrawals, reversals, or multiplier updates.",
            ],
            flowSteps: [
              "Verified Consumption Event",
              "Multiplier Calculation",
              "Ledger Credit Entry",
              "NEW",
              "PROCESSING",
              "APPROVED",
              "PAID_OUT",
            ],
          },
          {
            id: "earnings-ledger",
            index: "01",
            title: "Per-Event Payout Multipliers & Available-Balance Accounting",
            paragraphs: [
              "Qualifying consumption events on published datasets and reports generate append-only earnings ledger records annotated with the active payout multiplier at event time. A contributor's `availableBalance` is derived by netting settled earnings credits against pending withdrawal holds and completed payouts.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Snapshot the payout multiplier directly onto each ledger record so future rate adjustments never retroactively corrupt historical earnings.",
                "Distinguish earned, pending-hold, and paid-out states so a contributor cannot submit overlapping withdrawal requests against the same funds.",
              ],
            },
          },
          {
            id: "withdrawal-state-machine",
            index: "02",
            title: "Auditable Withdrawal State Machine",
            paragraphs: [
              "Withdrawal requests advance strictly along `NEW → PROCESSING → APPROVED → PAID_OUT` (with explicit rejection/release paths returning held funds to `availableBalance`). Every transition validates the current state, checks admin/reviewer role authorization, and records an immutable audit timestamp and actor ID.",
            ],
            inlineList: {
              title: "WITHDRAWAL LIFECYCLE GUARANTEES:",
              items: [
                "`NEW`: Validates minimum threshold and reserves funds from available balance.",
                "`PROCESSING`: Locks payout record for compliance/finance verification, blocking duplicate processing.",
                "`APPROVED`: Records reviewer sign-off and dispatches settlement instruction.",
                "`PAID_OUT`: Seals transaction with external settlement reference and triggers contributor receipt.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Finance reviewers and contributors share one transparent, reconstructible ledger where every naira or dollar earned and paid out traces back to specific verified content events and approval actors.",
            ],
          },
        ],
        stack: [
          "NestJS",
          "TypeScript",
          "Append-Only Ledger",
          "State Machine",
          "RBAC",
          "React Native",
        ],
      },
      {
        slug: "recommendation-engine-and-entitlements",
        index: "03",
        title: "Discovery Recommendation Engine (+30% Session Lift) & Entitlements",
        shortSummary:
          "Netflix/Instagram-inspired ranking pipeline personalizing news, datasets, and reports alongside unified search and role-based access control.",
        seoDescription:
          "How Sonaroid's personalized recommendation algorithm increased average session duration by 30% across news, verified datasets, and industry reports with strict entitlement enforcement.",
        readTimeMinutes: 5,
        tags: ["Recommendations", "Personalization", "Search", "RBAC"],
        updatedAt: "2026-10-20",
        metrics: [
          {
            value: "+30%",
            label: "Average session duration",
            context: "Measured lift after deploying personalized discovery feeds",
          },
          {
            value: "4 Types",
            label: "Unified resource index",
            context: "News, verified datasets, industry reports & infographics",
          },
          {
            value: "3 Roles",
            label: "Access control matrix",
            context: "Consumers, contributors & admins with audit trails",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Energy analysts visit Sonaroid for specific subsectors—upstream oil & gas, renewables, power grids, or regional policy—and quickly bounce if feeds surface chronological noise. I designed a discovery ranking layer inspired by Netflix and Instagram's multi-signal feeds that surfaces high-relevance datasets, news, and reports while respecting each user's subscription entitlements.",
            ],
          },
          {
            id: "ranking-pipeline",
            index: "01",
            title: "Multi-Signal Personalization & Unified Resource Search",
            paragraphs: [
              "The recommendation pipeline combines explicit user interests, recent reading and download interactions, topic affinity, and content freshness to score candidate items across all four content types. Unified search shares the same taxonomy and indexing metadata so users can pivot effortlessly from discovery feeds into deep keyword filtering.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Blend recency decay with user-topic affinity so breaking energy market news surfaces promptly without drowning out evergreen high-value datasets.",
                "Filter candidate sets through subscription and role entitlement rules before returning payloads so preview boundaries stay leak-proof.",
                "Serve Enterprise Workspace feeds through the same verified dataset pipeline so bespoke enterprise analytics inherit content verification and access auditing.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Deploying the personalized discovery engine increased average user session duration by 30%, turning single-article visits into multi-resource research sessions across news, datasets, and downloadable reports.",
            ],
          },
        ],
        stack: [
          "NestJS",
          "TypeScript",
          "Recommendation Engine",
          "Unified Search",
          "Enterprise Workspace",
          "Access Auditing",
        ],
      },
      {
        "slug": "satellite-earth-observation-and-geospatial-research",
        "index": "04",
        "title": "Satellite Earth Observation & Google Earth Engine",
        "shortSummary": "Designed a Python geospatial research service that transforms multi-sensor satellite observations into validated, geometry-aware energy-sector measurements.",
        "seoDescription": "Google Earth Engine, Landsat, Sentinel, GEDI and VIIRS geospatial processing, quality masking, GeoJSON, and solar-resource validation for energy research.",
        "readTimeMinutes": 6,
        "tags": [
          "Google Earth Engine",
          "Geospatial Analytics",
          "Remote Sensing",
          "Python",
          "FastAPI"
        ],
        "updatedAt": "2027-01-02",
        "metrics": [
          {
            "value": "5",
            "label": "Observation families",
            "context": "Thermal infrared, SAR, visible reflectance, NDVI and lidar"
          },
          {
            "value": "GeoJSON",
            "label": "Spatial contract",
            "context": "Point and polygon inputs with source-dated measurements"
          },
          {
            "value": "NASA POWER",
            "label": "Solar resource",
            "context": "Daily irradiation and mean irradiance calculations"
          }
        ],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Energy-Sector Remote Sensing",
            "paragraphs": [
              "I built a standalone Python service to make remote-sensing measurements accessible to energy research workflows. The design accepts geographic points and polygons, queries satellite observations for a selected date and returns structured, source-attributed spatial measurements.",
              "The work supports feasibility research into physical observations of energy infrastructure; satellite measurements are not presented as direct estimates of electricity generation or confirmed gas flaring."
            ],
            "flowSteps": [
              "Geographic Point or Polygon",
              "Earth Engine Catalog",
              "Quality Masks & Unit Conversion",
              "Spatial Reduction",
              "GeoJSON Response"
            ]
          },
          {
            "id": "multi-sensor",
            "index": "01",
            "title": "Multi-Sensor Earth Observation",
            "paragraphs": [
              "I integrated Google Earth Engine processing for Landsat thermal imagery, Sentinel-1 synthetic aperture radar, Sentinel-2 surface reflectance and vegetation indices, GEDI lidar samples, and VIIRS thermal-anomaly observations. Each measurement follows its sensor's acquisition dates, quality masks, spatial resolution and physical units."
            ],
            "panel": {
              "label": "ENGINEERING DECISIONS",
              "items": [
                "Normalize values into meaningful measurement units and preserve source acquisition dates.",
                "Validate geographic inputs and distinguish unavailable imagery from genuine zero-valued observations.",
                "Keep sensor-specific interpretation explicit rather than treating different satellite products as interchangeable."
              ]
            }
          },
          {
            "id": "validation",
            "index": "02",
            "title": "Geospatial Quality & Solar Resource Validation",
            "paragraphs": [
              "I developed plausibility checks, adaptive valid-pixel thresholds, and regression tests for the satellite-processing pipeline, including reference comparisons and observation availability. I also implemented daily solar irradiation and mean irradiance retrieval through NASA POWER, distinguishing incoming solar resource from actual plant output."
            ],
            "panel": {
              "label": "RESEARCH RIGOR",
              "items": [
                "Quality-filter cloudy, saturated or degraded observations.",
                "Use explicit date coverage and preserve missing values rather than inventing readings.",
                "Compare independent measurement sources while retaining the limits of the underlying spatial resolution."
              ]
            }
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "Research Engineering Foundation",
            "paragraphs": [
              "The service provides a reusable, testable foundation for geospatial energy research with multiple remote-sensing data families and defensible physical interpretations. Its value is a consistent measurement contract, not an unsupported claim of plant-level forecasting accuracy."
            ]
          }
        ],
        "stack": [
          "Python",
          "FastAPI",
          "Google Earth Engine",
          "Landsat",
          "Sentinel-1",
          "Sentinel-2",
          "GEDI",
          "VIIRS",
          "NASA POWER",
          "GeoJSON",
          "Docker",
          "pytest"
        ]
      },
      {
        "slug": "grounded-ai-search-and-rag",
        "index": "05",
        "title": "Grounded AI Search, Hybrid RAG & Local Inference",
        "shortSummary": "Built and refined an energy intelligence assistant using local LLM inference, hybrid retrieval, cross-encoder reranking, live structured-data statistics and source-grounded streaming answers.",
        "seoDescription": "Sonaroid's energy intelligence AI service: FastAPI, PostgreSQL/pgvector, hybrid RAG, reciprocal rank fusion, neural reranking, local inference and grounded citations.",
        "readTimeMinutes": 7,
        "tags": [
          "RAG",
          "LLM Engineering",
          "pgvector",
          "Hybrid Search",
          "FastAPI"
        ],
        "updatedAt": "2027-01-02",
        "metrics": [
          {
            "value": "Hybrid",
            "label": "Retrieval",
            "context": "Dense vector and lexical search fused by rank"
          },
          {
            "value": "4 Types",
            "label": "Indexed resources",
            "context": "Reports, data tables, infographics and news"
          },
          {
            "value": "SSE",
            "label": "Streaming answers",
            "context": "Structured response events and validated source references"
          }
        ],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Grounded Energy Intelligence",
            "paragraphs": [
              "I built a dedicated Python AI service to answer questions using Sonaroid's own energy resources. The NestJS application connects to a FastAPI service that retrieves relevant evidence from PostgreSQL and generates answers through local quantized language-model inference.",
              "The assistant is designed to distinguish grounded evidence from unavailable information, link answers back to source materials, and stream structured results to the application."
            ],
            "flowSteps": [
              "Question",
              "Dense + Full-Text Retrieval",
              "Rank Fusion & Reranking",
              "Context Assembly",
              "Local LLM",
              "Validated Sources & Answer"
            ]
          },
          {
            "id": "retrieval",
            "index": "01",
            "title": "Hybrid Retrieval & Relevance Control",
            "paragraphs": [
              "I implemented semantic embeddings and indexed vector search alongside PostgreSQL full-text search, merged candidate rankings with reciprocal rank fusion, and introduced a local cross-encoder to refine relevance. A relevance threshold and context budgeting reduce unrelated material entering the generation prompt, with relevant news available as a secondary search source."
            ],
            "panel": {
              "label": "KEY ENGINEERING DECISIONS",
              "items": [
                "Combine semantic similarity with lexical matching to improve coverage of specialist names and terminology.",
                "Rerank candidate passages and prioritize relevant evidence within a limited context window.",
                "Index multiple resource types, with document metadata and source references preserved."
              ]
            }
          },
          {
            "id": "structured-data-and-citations",
            "index": "02",
            "title": "Structured Data, Source Integrity & Streaming",
            "paragraphs": [
              "I extended retrieval beyond document excerpts by loading selected table data to compute numerical summaries directly from source rows. The indexing pipeline extracts and normalizes document text and structured resources; generation assembles answer context and resolves citations to valid source references.",
              "The streaming API emits structured answer events and citation metadata, and includes checks to remove unsupported citation links. These controls make technical research responses easier to trace and evaluate."
            ],
            "panel": {
              "label": "ENGINEERING FOCUS",
              "items": [
                "Calculate statistics deterministically from retrieved table records instead of relying on model arithmetic.",
                "Provide a source-grounded answer format and explicit behavior when retrieval yields no usable evidence.",
                "Stream responses through SSE and manage inference concurrency in the service."
              ]
            }
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "Context-Aware Research Assistant",
            "paragraphs": [
              "This work combines retrieval engineering, local model integration, data extraction and API design into a single research-assistant pipeline. I refined its retrieval, table analysis and response integrity based on the actual information users need to investigate energy markets."
            ]
          }
        ],
        "stack": [
          "Python",
          "FastAPI",
          "PostgreSQL",
          "pgvector",
          "HNSW",
          "Full-Text Search",
          "Sentence Transformers",
          "Cross-Encoder Reranking",
          "llama.cpp",
          "SSE",
          "PDF Processing",
          "Docker"
        ]
      },
      {
        "slug": "automated-energy-news-intelligence",
        "index": "06",
        "title": "Automated Energy News Ingestion & AI Classification",
        "shortSummary": "Enhanced a scheduled ingestion pipeline with structured AI relevance classification, duplicate handling, reliable publishing checks and model-usage accounting.",
        "seoDescription": "Sonaroid energy news automation: scheduled Google Alerts ingestion, Gmail API, OpenAI structured classification, article deduplication, publish verification and usage monitoring.",
        "readTimeMinutes": 5,
        "tags": [
          "Automation",
          "News Intelligence",
          "OpenAI",
          "Gmail API",
          "Python"
        ],
        "updatedAt": "2027-01-02",
        "metrics": [
          {
            "value": "Scheduled",
            "label": "Ingestion workflow",
            "context": "Recurring processing of alert newsletters"
          },
          {
            "value": "JSON",
            "label": "Classification contract",
            "context": "Validated structured relevance and language outputs"
          },
          {
            "value": "Deduplicated",
            "label": "Article processing",
            "context": "Repeated stories suppressed before classification"
          }
        ],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Automated News Curation",
            "paragraphs": [
              "I contributed to the automated news pipeline that processes energy-sector alerts, extracts article information, evaluates relevance using an AI classifier and sends qualifying articles to the Sonaroid backend. My work strengthened ingestion reliability and reduced repeated processing."
            ],
            "flowSteps": [
              "Scheduled Alert Ingestion",
              "HTML Extraction",
              "Article Deduplication",
              "AI Classification",
              "Confirmed Backend Save"
            ]
          },
          {
            "id": "classification",
            "index": "01",
            "title": "Structured AI Classification & Efficient Processing",
            "paragraphs": [
              "I improved extraction of article text from structured alert messages, corrected whitespace handling, and used a validated structured-output contract for relevance and language decisions. Duplicate article detection occurs before a repeated classifier call, and token usage and estimated inference cost are recorded for each run."
            ],
            "panel": {
              "label": "KEY ENGINEERING DECISIONS",
              "items": [
                "Validate classifier output before accepting it as a publishing decision.",
                "Avoid classifying the same article repeatedly within an ingestion run.",
                "Track model usage and estimated cost while maintaining a predictable response contract."
              ]
            }
          },
          {
            "id": "reliability",
            "index": "02",
            "title": "Reliable Scheduling & Publish Confirmation",
            "paragraphs": [
              "I hardened the scheduled container workflow so job configuration is available to the recurring process, and contributed safeguards that confirm a backend save or accepted duplicate before treating ingestion as successful. Tests cover extraction, classification, duplicate handling and unsuccessful publication responses."
            ],
            "panel": {
              "label": "OPERATIONAL FOCUS",
              "items": [
                "Separate unsuccessful backend responses from confirmed article handling.",
                "Retain unread messages when processing has not been successfully completed.",
                "Use automated regression checks for malformed classification output and duplicate articles."
              ]
            }
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "Reliable Energy-News Processing",
            "paragraphs": [
              "These contributions give the automated content workflow clearer success conditions, reduced duplicate processing, and visibility into model usage, supporting the broader energy intelligence platform without claiming unmeasured cost or performance gains."
            ]
          }
        ],
        "stack": [
          "Python",
          "Gmail API",
          "Google Alerts",
          "OpenAI Responses API",
          "Structured Outputs",
          "Beautiful Soup",
          "Requests",
          "Docker",
          "Cron",
          "unittest"
        ]
      },
    ],
  },
  {
    slug: "deledev-ai-ops",
    index: "03",
    name: "DeleDev AI Operations Platform",
    subtitle: "Autonomous Multi-Agent Business Development & Blog Publishing",
    domain: "AI & Automation",
    role: "Creator & Systems Architect",
    timeline: "2026",
    year: 2026,
    description:
      "Production multi-agent business development and content operations platform embedded directly into DeleDev. Coordinates seven specialized AI agents (discovery, research, qualification, outreach, conversation, scheduling, and briefing) with conservative AI budget reservations, fail-closed rate limits, cryptographic webhook verification, human takeover, emergency kill-switch, and a GitHub Actions blog autopublishing pipeline.",
    seoDescription:
      "Engineering brag sheet for the DeleDev AI Operations Platform: 7 durable autonomous agents, conservative AI budget reservations, fail-closed outbound caps, HMAC-signed webhooks, human-in-the-loop takeover, and GitHub Actions blog publishing.",
    liveUrl: "https://www.deledev.com/",
    repoUrl: "https://github.com/delehq/delehq",
    highlights: [
      "7 durable lease-based autonomous agents with pause/stop semantics",
      "Fail-closed AI cost reservation & rolling outbound domain sending caps",
      "Signed Resend/inbox webhooks with atomic draft invalidation & takeover",
      "43 automated unit/integration tests + 6 Playwright UI contract tests",
    ],
    updatedAt: "2026-12-30",
    topics: [
      {
        slug: "autonomous-bd-engine-and-safety-guards",
        index: "01",
        title: "Autonomous BD Engine, Budget Guards & Human Takeover",
        shortSummary:
          "7 lease-based agents with conservative AI cost reservations, fail-closed rate limits, signed inbox webhooks, and transactional emergency stop.",
        seoDescription:
          "How DeleDev engineered a safe autonomous business development system with 7 specialized agents, PostgreSQL-enforced budget reservations, idempotent outbound reservations, human takeover, and an emergency stop.",
        readTimeMinutes: 7,
        tags: ["AI Agents", "Safety Invariants", "PostgreSQL RPC", "Webhooks"],
        updatedAt: "2026-12-30",
        metrics: [
          {
            value: "7 Agents",
            label: "Specialized pipeline",
            context: "Discovery → Research → Qualify → Outreach → Reply → Calendar → Brief",
          },
          {
            value: "43 Tests",
            label: "Safety & logic suite",
            context: "Verifying budget caps, emergency stop, webhooks & idempotency",
          },
          {
            value: "Fail-Closed",
            label: "Spend & send limits",
            context: "Zero AI calls or outbound sends without atomic DB reservation",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Autonomous outreach agents can fail expensively: runaway LLM token spend, duplicate emails sent after worker retries, hallucinated pricing commitments, or emails continuing after a prospect opts out. I engineered DeleDev's Business Development subsystem so safety invariants live inside PostgreSQL transactions and strict schema validators—not just prompt instructions.",
            ],
            flowSteps: [
              "Lease Job (Pause-Aware)",
              "Reserve AI Cost",
              "Strict JSON Validation",
              "Policy & Boundary Check",
              "Reserve Outbound Slot",
              "Send / Reconcile",
            ],
          },
          {
            id: "durable-agents-and-budgets",
            index: "01",
            title: "Durable Lease Queue & Conservative AI Budget Reservations",
            paragraphs: [
              "Seven registered agents run on an idempotent, lease-based job queue in PostgreSQL. Before any LLM provider call executes, a database RPC reserves conservative worst-case spend (all input tokens plus maximum output tokens) against the monthly AI budget and per-day request cap. If a provider fails, the router falls back cleanly across configured free/reviewed providers with identical conversation context.",
              "If budgets are exhausted, work queues safely without calling external APIs rather than fabricating success.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "JSON response validation rejects truncated completions, refusals, schema mismatches, and missing token usage metadata.",
                "Simulation mode cannot invoke real outbound email or calendar providers even when production credentials exist in environment variables.",
                "Interrupted sends are quarantined rather than blindly retried, preventing duplicate prospect emails even after worker lease expiry.",
              ],
            },
          },
          {
            id: "webhooks-takeover-emergency",
            index: "02",
            title: "Signed Webhooks, Human Takeover & Transactional Emergency Stop",
            paragraphs: [
              "Inbound replies and Resend delivery events pass through cryptographic signature verification and replay-window validation before touching conversation state. Ingesting a new prospect reply atomically invalidates stale pending drafts and queues a contextual response—or immediately pauses automation and notifies the owner if the prospect asks a human-only decision question (pricing commitments, legal terms, or unsubscribe).",
              "An emergency stop cancels pending outbound communication atomically and cannot be accidentally cleared by a stale settings save.",
            ],
            inlineList: {
              title: "HARD BOUNDARIES ENFORCED IN CODE:",
              items: [
                "`Unsubscribe`: Survives retries, permanently suppresses the contact, and cancels all pending follow-ups.",
                "`Calendar Reconciliation`: Only real provider-accepted invitations on qualified leads count toward weekly meeting KPIs.",
                "`SSRF Protection`: Private-network and malformed URLs are rejected before any discovery source fetch executes.",
                "`RLS & Auth`: Private BD tables and privileged RPCs reject ordinary authenticated users.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "DeleDev runs a real, auditable autonomous business development console verified by 43 automated unit/integration tests and 6 Playwright browser contract tests across desktop and mobile viewports—combining AI leverage with deterministic financial and communication guardrails.",
            ],
          },
        ],
        stack: [
          "Next.js",
          "TypeScript",
          "PostgreSQL RPC",
          "Supabase RLS",
          "Resend",
          "Google Calendar API",
          "Playwright",
          "Node Test Runner",
        ],
      },
      {
        slug: "automated-blog-publishing-pipeline",
        index: "02",
        title: "Idempotent Blog Auto-Publishing & Multi-Channel Indexing Pipeline",
        shortSummary:
          "GitHub Actions queue delivery to an authenticated Next.js publishing API with slug idempotency, Supabase media ingestion, and automatic SEO indexing.",
        seoDescription:
          "Architecture of DeleDev's GitHub Actions blog autopublishing pipeline: least-privilege workflows, secret-safe validation, Supabase Storage media ingestion, slug deduplication, and IndexNow/Google indexing.",
        readTimeMinutes: 5,
        tags: ["GitHub Actions", "SEO Indexing", "Idempotency", "Next.js API"],
        updatedAt: "2026-12-28",
        metrics: [
          {
            value: "Idempotent",
            label: "Slug deduplication",
            context: "Retries & duplicate commits never create duplicate blog posts",
          },
          {
            value: "Zero Leaks",
            label: "Secret hygiene",
            context: "Bearer token read only from GitHub Secrets, never logged",
          },
          {
            value: "Multi-Sink",
            label: "Auto-distribution",
            context: "Supabase Storage + IndexNow + Google Indexing + Dev.to/CoderLegion",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Publishing technical writing shouldn't require manual dashboard copying, image re-uploading, and remembering to ping search engines. I built a Git-backed queue in `.autopublish/` processed by a least-privilege GitHub Actions workflow that submits validated JSON payloads to DeleDev's authenticated `/api/blog/auto-publish` endpoint.",
            ],
          },
          {
            id: "queue-and-idempotency",
            index: "01",
            title: "Queue Lifecycle, Slug Protection & Failure Isolation",
            paragraphs: [
              "Each queued JSON file is schema-validated locally before any network request fires. On successful publish (or an idempotent `already_published` response from the API), the workflow archives the file into `.autopublish/published/` and records commit metadata without triggering an infinite workflow loop. Malformed JSON or HTTP errors fail loudly while keeping failed files intact for troubleshooting and safe retries.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Concurrency group (`cancel-in-progress: false`) serializes publishing runs so rapid pushes never race on the same slug.",
                "Backend downloads remote cover images, uploads them into Supabase `media` storage, inserts the post record, and fans out to IndexNow, Google Indexing, and cross-posting connectors.",
                "Covered by dedicated automated tests verifying YAML permissions, schema validation, multi-article batching, duplicate prevention, and secret-free error output.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Dropping a JSON article into `.autopublish/` and pushing to `master` reliably publishes the article with hosted cover media, fresh sitemap/RSS inclusion, and automated search-engine indexing—with zero duplicated records on retries.",
            ],
          },
        ],
        stack: [
          "GitHub Actions",
          "Next.js API Routes",
          "Supabase Storage",
          "IndexNow",
          "Google Indexing API",
          "TypeScript",
        ],
      },
    ],
  },
  {
    slug: "toksnet-africa",
    index: "04",
    name: "ToksNet Africa",
    subtitle: "Microservices Platform Migration, ML Recommendations & AI Security",
    domain: "Infrastructure",
    role: "Software Engineer",
    timeline: "Jun 2024 – Dec 2025",
    year: 2025,
    description:
      "Led core architecture and platform engineering initiatives at ToksNet Africa: migrating a production monolith into containerized Kubernetes microservices (+15% performance, -25% deployment time), shipping an ML recommendation engine (+10% engagement, -20% churn), and leading a team of 3 engineers implementing AI-driven security protocols (-15% vulnerabilities).",
    seoDescription:
      "Engineering brag sheet for ToksNet Africa: monolith-to-microservices migration on Docker & Kubernetes (+15% performance, -25% deploy time), ML recommendations (-20% churn), and AI security hardening (-15% vulnerabilities).",
    highlights: [
      "+15% system performance & -25% deployment time via Kubernetes microservices",
      "+10% user engagement & -20% churn within 6 months via ML recommendations",
      "-15% security vulnerabilities leading a 3-developer security initiative",
      "End-to-end ownership of cloud infrastructure, CI/CD & release automation",
    ],
    updatedAt: "2025-12-01",
    topics: [
      {
        slug: "monolith-to-microservices-kubernetes",
        index: "01",
        title: "Monolith-to-Microservices Migration on Docker & Kubernetes",
        shortSummary:
          "Decomposing a tightly coupled monolith into independently deployable services on Docker and Kubernetes, improving performance 15% and cutting deploy time 25%.",
        seoDescription:
          "How I led ToksNet Africa's migration from a monolith to Docker and Kubernetes microservices, improving runtime performance by 15% and reducing deployment time by 25%.",
        readTimeMinutes: 6,
        tags: ["Microservices", "Kubernetes", "Docker", "CI/CD"],
        updatedAt: "2025-12-01",
        metrics: [
          {
            value: "+15%",
            label: "Performance gain",
            context: "Independent scaling & hot-path isolation across services",
          },
          {
            value: "-25%",
            label: "Deployment time",
            context: "Decoupled CI/CD pipelines & smaller container artifacts",
          },
          {
            value: "Zero-Downtime",
            label: "Incremental cutover",
            context: "Strangler-style service extraction with automated rollbacks",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "As feature velocity grew at ToksNet Africa, the monolithic codebase became a release bottleneck: small UI or recommendation updates required full-application rebuilds, and CPU-heavy workloads contended with interactive user traffic. I led the migration into modular microservices orchestrated on Docker and Kubernetes while owning CI/CD and release reliability.",
            ],
          },
          {
            id: "decomposition-strategy",
            index: "01",
            title: "Domain Decomposition & Containerized Orchestration",
            paragraphs: [
              "Instead of a risky big-bang rewrite, high-churn and compute-intensive domains were carved out incrementally behind stable internal contracts. Each service shipped with its own lightweight Docker image, Kubernetes deployment manifests, health probes, and resource bounds.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Prioritized extracting high-contention workloads first so horizontal autoscaling immediately relieved pressure on core request paths.",
                "Standardized health checks (`liveness` and `readiness` probes) and automated CI/CD release pipelines to eliminate manual server steps.",
                "Enforced clean service boundaries to prevent distributed-monolith coupling across deployments.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "The migration improved overall platform performance by 15% and reduced deployment turnaround time by 25%, allowing teams to ship independent services safely without coordinating whole-monolith release windows.",
            ],
          },
        ],
        stack: [
          "Docker",
          "Kubernetes",
          "Microservices",
          "CI/CD",
          "Node.js",
          "Cloud Infrastructure",
        ],
      },
      {
        slug: "ml-recommendations-and-ai-security",
        index: "02",
        title: "ML Recommendation Engine (-20% Churn) & AI Security Hardening",
        shortSummary:
          "Spearheading an ML recommendation engine that boosted engagement 10% and cut churn 20%, plus leading 3 engineers to reduce vulnerabilities 15%.",
        seoDescription:
          "Shipping an ML recommendation engine (+10% engagement, -20% churn in 6 months) and leading 3 developers on AI-driven security protocols (-15% vulnerabilities) at ToksNet Africa.",
        readTimeMinutes: 5,
        tags: ["Machine Learning", "Retention", "Security Leadership", "AI"],
        updatedAt: "2025-12-01",
        metrics: [
          {
            value: "-20%",
            label: "Churn reduction",
            context: "Measured over 6 months post-recommendation launch",
          },
          {
            value: "+10%",
            label: "Engagement lift",
            context: "Higher repeat interactions from personalized content",
          },
          {
            value: "-15%",
            label: "Vulnerabilities reduced",
            context: "Leading 3 engineers on AI-assisted security protocols",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Retention and platform trust were twin priorities at ToksNet Africa. I spearheaded the ML-powered recommendation engine from data pipeline through production serving, and led a 3-developer initiative introducing AI-assisted security checks and hardened operational protocols across the engineering lifecycle.",
            ],
          },
          {
            id: "ml-retention",
            index: "01",
            title: "ML-Powered Recommendations & Retention Loop",
            paragraphs: [
              "By turning historical user interactions into structured preference signals served with low latency alongside core application APIs, the recommendation engine surfaced relevant content before users disengaged—lifting engagement by 10% and cutting churn by 20% within six months.",
            ],
          },
          {
            id: "ai-security-leadership",
            index: "02",
            title: "Leading 3 Engineers on AI-Driven Security Protocols",
            paragraphs: [
              "I led a team of three developers to embed automated vulnerability scanning, anomaly detection, and stricter secure-coding gates directly into pull requests and release workflows. Security shifted left from reactive patching to continuous prevention, cutting measured vulnerabilities by 15%.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Paired automated AI-assisted security checks with clear human review checklists so alerts stayed actionable instead of creating alert fatigue.",
                "Integrated security gates directly into CI/CD pipelines so regressions were caught before production promotion.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "Delivered measurable product and security outcomes in parallel: +10% engagement, -20% churn over six months, and a 15% reduction in security vulnerabilities across production services.",
            ],
          },
        ],
        stack: [
          "ML Recommendations",
          "AI Security Protocols",
          "CI/CD Security Gates",
          "Team Leadership",
          "Python",
          "Node.js",
        ],
      },
    ],
  },
  {
    slug: "aedion",
    index: "05",
    name: "AEDION Healthcare",
    subtitle: "Healthcare Backend, AI Retrieval & Model Integration",
    domain: "Healthcare",
    role: "Lead Backend Engineer",
    timeline: "2025",
    year: 2025,
    description:
      "Led backend architecture, cloud engineering, and DevOps for AEDION—a secure, scalable healthcare platform integrating OpenAI capabilities with strict data-handling boundaries and production cloud reliability.",
    seoDescription:
      "Engineering brag sheet for AEDION Healthcare: secure backend architecture, AI integration, retrieval and computer vision, cloud engineering and DevOps delivery.",
    liveUrl: "https://aedion.ai",
    caseStudySlug: "aedion",
    highlights: [
      "Security-first backend architecture for sensitive healthcare workflows",
      "Controlled OpenAI integration layer with schema validation & timeouts",
      "Production cloud infrastructure & automated DevOps delivery",
      "Python AI service integration with retrieval and computer vision",
    ],
    updatedAt: "2027-01-02",
    topics: [
      {
        slug: "healthcare-backend-and-openai-integration",
        index: "01",
        title: "Secure Healthcare Backend Architecture & OpenAI Integration",
        shortSummary:
          "Security-first backend design, mediated OpenAI API orchestration, and hardened cloud DevOps for healthcare workloads.",
        seoDescription:
          "Backend architecture, controlled OpenAI integration, and cloud DevOps practices engineered for AEDION's healthcare platform.",
        readTimeMinutes: 5,
        tags: ["Healthcare", "OpenAI", "Cloud DevOps", "Backend Security"],
        updatedAt: "2025-11-01",
        metrics: [
          {
            value: "Server-Mediated",
            label: "OpenAI gateway",
            context: "Prompts, rate limits & outputs validated behind backend boundary",
          },
          {
            value: "Least-Privilege",
            label: "Cloud posture",
            context: "Scoped IAM roles, encrypted transport & segmented environments",
          },
          {
            value: "Automated",
            label: "CI/CD delivery",
            context: "Repeatable cloud deployments with environment isolation",
          },
        ],
        sections: [
          {
            id: "overview",
            index: "OVERVIEW",
            title: "System Scope",
            paragraphs: [
              "Healthcare products leave zero margin for sloppy API key exposure, unvalidated AI outputs, or ad-hoc cloud deployments. As Lead Backend Engineer on AEDION, I owned the backend service architecture, OpenAI integration boundary, and cloud DevOps pipeline from design through production.",
            ],
          },
          {
            id: "ai-boundary-and-cloud",
            index: "01",
            title: "Controlled OpenAI Orchestration & Cloud Hardening",
            paragraphs: [
              "All OpenAI interactions run exclusively through server-side orchestration services that sanitize inputs, enforce strict timeout and retry budgets, validate response structure, and prevent sensitive metadata from leaking into logs. Cloud infrastructure follows least-privilege access policies with clean environment separation between staging and production.",
            ],
            panel: {
              label: "KEY ENGINEERING DECISIONS",
              items: [
                "Centralized all OpenAI calls behind typed backend adapters with deterministic timeouts and graceful fallback responses.",
                "Separated secrets management, staging/production environments, and automated CI/CD checks to guarantee reproducible cloud releases.",
              ],
            },
          },
          {
            id: "outcome",
            index: "OUTCOME",
            title: "Architectural Outcome",
            paragraphs: [
              "AEDION launched on a maintainable, security-conscious backend foundation capable of evolving AI-assisted healthcare workflows safely as usage scales.",
            ],
          },
        ],
        stack: [
          "Node.js",
          "TypeScript",
          "OpenAI API",
          "AWS / Cloud",
          "Docker",
          "CI/CD",
          "Security Engineering",
        ],
      },
      {
        "slug": "retrieval-and-ai-services",
        "index": "02",
        "title": "Python AI Services, Retrieval & Computer Vision",
        "shortSummary": "Healthcare AI engineering with FastAPI, LangChain/FAISS retrieval and PyTorch computer-vision integration; scope is software integration, not clinical validation or model training.",
        "seoDescription": "Healthcare AI engineering with FastAPI, LangChain/FAISS retrieval and PyTorch computer-vision integration; scope is software integration, not clinical validation or model training.",
        "readTimeMinutes": 5,
        "tags": [
          "Python",
          "FastAPI",
          "RAG",
          "FAISS",
          "PyTorch"
        ],
        "metrics": [],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Service Separation",
            "paragraphs": [
              "The healthcare platform includes Python AI services alongside its application backend. Separating inference and retrieval integrations from the core application supports a clear boundary for model-facing requests and independent service evolution."
            ],
            "flowSteps": [
              "Application Backend",
              "Python Service",
              "Retrieval / Model Integration",
              "Structured Response"
            ]
          },
          {
            "id": "retrieval",
            "index": "01",
            "title": "Retrieval-augmented Generation",
            "paragraphs": [
              "The Python service uses LangChain and FAISS-based retrieval to select relevant information for a model interaction. Retrieval and application validation are distinct responsibilities: retrieved context does not itself guarantee factual or clinically sound output."
            ]
          },
          {
            "id": "vision",
            "index": "02",
            "title": "Computer-vision Integration",
            "paragraphs": [
              "A PyTorch-based computer-vision integration demonstrates the work required to expose model-driven capabilities as part of an application workflow. This describes model integration and service orchestration, not original model training, clinical accuracy claims or regulatory validation."
            ]
          },
          {
            "id": "scope",
            "index": "OUTCOME",
            "title": "Evidence Boundary",
            "paragraphs": [
              "The case study records software architecture and integration capabilities only. Model results, patient information, proprietary source and clinical performance data remain outside the public portfolio."
            ]
          }
        ],
        "stack": [
          "Python",
          "FastAPI",
          "LangChain",
          "FAISS",
          "PyTorch",
          "NestJS",
          "TypeScript"
        ],
        "updatedAt": "2027-01-02"
      },
    ],
  },
  {
    "slug": "peopleflow-hrm",
    "index": "06",
    "name": "PeopleFlow HRM",
    "subtitle": "C# and ASP.NET Core Business Application",
    "domain": "Business Software",
    "role": "Software Engineering / Portfolio Project",
    "timeline": "Portfolio case study, January 2027",
    "year": 2027,
    "description": "Presentation-ready HR management application with ASP.NET Core 10, C#, SQLite and React/TypeScript, supporting employee records, attendance, leave, payroll and recruitment workflows.",
    "seoDescription": "PeopleFlow HRM portfolio project: ASP.NET Core 10, C#, SQLite persistence, transactional HR workflows, React/TypeScript administration interface and verification.",
    "repoUrl": "https://github.com/delehq/HRM",
    "caseStudySlug": "peopleflow-hrm",
    "highlights": [
      "ASP.NET Core 10 REST API and React/TypeScript client",
      "15 documented operational modules and a persistent SQLite backend",
      "Server-side validation, leave and payroll state transitions, API and browser verification"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "aspnet-core-hr-workflows",
        "index": "01",
        "title": "ASP.NET Core API & Transactional HR Workflows",
        "shortSummary": "A C# backend for HR records, leave approval, attendance and payroll calculations, with persistent SQLite storage and server-side validation.",
        "seoDescription": "A C# backend for HR records, leave approval, attendance and payroll calculations, with persistent SQLite storage and server-side validation.",
        "readTimeMinutes": 5,
        "tags": [
          "C#",
          "ASP.NET Core",
          "SQLite",
          "Business Workflows"
        ],
        "metrics": [
          {
            "value": "15",
            "label": "Documented modules",
            "context": "Operational navigation in the portfolio demonstration"
          },
          {
            "value": ".NET 10",
            "label": "API runtime",
            "context": "ASP.NET Core with C# and SQLite"
          },
          {
            "value": "Single host",
            "label": "Presentation deployment",
            "context": "Frontend served from the .NET application"
          }
        ],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "System Scope",
            "paragraphs": [
              "PeopleFlow is a presentation-ready HR management application. Its REST API owns business state, while a schema-driven React/TypeScript client provides the administration workflows. The frontend build is served by the .NET host, simplifying local presentation deployment."
            ],
            "flowSteps": [
              "React Admin UI",
              "ASP.NET Core REST API",
              "Validation & Workflow Rules",
              "Transactional SQLite Store",
              "Persisted Dashboard State"
            ]
          },
          {
            "id": "business-rules",
            "index": "01",
            "title": "Server-owned Business Rules",
            "paragraphs": [
              "Leave transitions and payroll status changes are explicit commands rather than arbitrary client edits. The backend validates required fields, reference relationships, uniqueness and payroll arithmetic before accepting writes. Attendance is unique per employee and date, and a payroll run avoids duplicate employee-month records."
            ]
          },
          {
            "id": "persistence",
            "index": "02",
            "title": "Persistence and Verification",
            "paragraphs": [
              "Operational records live in SQLite rather than browser-only state. Transactional writes protect related changes, and the included verification scripts exercise API workflows, browser navigation and persistence across server restart. These checks are part of the repository; no unverified performance metrics are claimed."
            ]
          },
          {
            "id": "scope",
            "index": "OUTCOME",
            "title": "Demonstration Boundary",
            "paragraphs": [
              "The application is a portfolio demonstration with one administrator role and test data. Payroll models gross/net calculations and printable payslips; the system is not a verified production payroll rollout and does not claim tax filing or real payment processing."
            ]
          }
        ],
        "stack": [
          "C#",
          ".NET 10",
          "ASP.NET Core",
          "SQLite",
          "React",
          "TypeScript",
          "Playwright"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
  {
    "slug": "hotel-property-management",
    "index": "07",
    "name": "Hotel Property Management System",
    "subtitle": "Local-first .NET Modular Monolith",
    "domain": "Business Software",
    "role": "Software Engineering Contributor",
    "timeline": "2026 release candidate",
    "year": 2026,
    "description": "Engineering contribution to a local-first hotel property management release candidate, using C#, ASP.NET Core 10, EF Core, PostgreSQL and Angular for reliable operational workflows and separate reporting.",
    "seoDescription": "An anonymized .NET hotel property management case study: C#, ASP.NET Core, EF Core, PostgreSQL, Angular and reliable local-first workflows.",
    "caseStudySlug": "hotel-property-management",
    "highlights": [
      "ASP.NET Core 10 and Angular application",
      "Modular-monolith boundaries with PostgreSQL transactions",
      "Local operations and separate read-only reporting"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "local-first-modular-monolith",
        "index": "01",
        "title": "Local-first Architecture & Transactional Business State",
        "shortSummary": "Engineering contribution to a local-first ASP.NET Core modular monolith with PostgreSQL, Angular, transaction-safe operations and a separate reporting path.",
        "seoDescription": "Engineering contribution to a local-first ASP.NET Core modular monolith with PostgreSQL, Angular, transaction-safe operations and a separate reporting path.",
        "readTimeMinutes": 5,
        "tags": [
          "C#",
          ".NET",
          "Angular",
          "Local-first",
          "Modular Monolith"
        ],
        "metrics": [
          {
            "value": ".NET 10",
            "label": "Backend runtime",
            "context": "ASP.NET Core and EF Core"
          },
          {
            "value": "Local-first",
            "label": "Operational model",
            "context": "Local path independent of remote reporting"
          },
          {
            "value": "RC",
            "label": "Delivery stage",
            "context": "Release candidate, not a verified production rollout"
          }
        ],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "System Scope",
            "paragraphs": [
              "This anonymized release-candidate case study covers a business application for property operations. The architecture keeps related operational modules together while maintaining clear domain boundaries, allowing local workflows to continue without tying each transaction to remote reporting availability."
            ],
            "flowSteps": [
              "Angular Client",
              "Local ASP.NET Core Host",
              "Domain Modules",
              "EF Core + PostgreSQL",
              "Read-only Reporting"
            ]
          },
          {
            "id": "modules",
            "index": "01",
            "title": "Modular Design Without Distributed Writes",
            "paragraphs": [
              "Related business workflows benefit from a shared transactional boundary. A modular monolith provides explicit domain responsibilities without forcing a distributed transaction for every ordinary operation. This approach can simplify deployment and testing when there is not yet a demonstrated need to split services."
            ]
          },
          {
            "id": "state",
            "index": "02",
            "title": "Reliable Business State",
            "paragraphs": [
              "Server-side validation, transaction boundaries and idempotent operations protect state during failure and retries. Keeping a read-only reporting path separate reduces coupling with operational workflows. The discussion is intentionally general and does not disclose proprietary schema, credentials, code, or client-specific processes."
            ]
          },
          {
            "id": "release",
            "index": "OUTCOME",
            "title": "Release-candidate Boundary",
            "paragraphs": [
              "The contribution includes release packaging, recovery tooling and technical handover. This is a release-candidate case study rather than a claim about verified production rollout or measured uptime."
            ]
          }
        ],
        "stack": [
          "C#",
          ".NET 10",
          "ASP.NET Core",
          "EF Core",
          "PostgreSQL",
          "Angular",
          "TypeScript"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
  {
    "slug": "financial-ledger-service",
    "index": "08",
    "name": "Financial Ledger Service",
    "subtitle": "Go and PostgreSQL Transactional Backend",
    "domain": "FinTech",
    "role": "Backend Engineering / Pre-launch",
    "timeline": "2026 engineering project",
    "year": 2026,
    "description": "Go-based financial backend project using PostgreSQL and a double-entry ledger, transaction-safe posting and durable asynchronous events. Pre-launch engineering work, not a live financial service.",
    "seoDescription": "An anonymized Go financial backend case study covering double-entry accounting, PostgreSQL transaction boundaries, and durable event processing.",
    "caseStudySlug": "financial-ledger-service",
    "highlights": [
      "Go services using chi and pgx",
      "Double-entry ledger and transaction-safe posting",
      "Outbox-based asynchronous processing"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "ledger-and-outbox",
        "index": "01",
        "title": "Double-entry Ledger & Durable Event Processing",
        "shortSummary": "Go and PostgreSQL architecture for balanced financial posting and asynchronous events, documented as pre-launch engineering.",
        "seoDescription": "Go and PostgreSQL architecture for balanced financial posting and asynchronous events, documented as pre-launch engineering.",
        "readTimeMinutes": 5,
        "tags": [
          "Go",
          "PostgreSQL",
          "Ledger",
          "Outbox"
        ],
        "metrics": [
          {
            "value": "2-sided",
            "label": "Ledger model",
            "context": "Balanced debit and credit accounting"
          },
          {
            "value": "ACID",
            "label": "Posting boundary",
            "context": "Related state changes within a database transaction"
          },
          {
            "value": "Pre-launch",
            "label": "Delivery stage",
            "context": "No live-service performance claimed"
          }
        ],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "System Scope",
            "paragraphs": [
              "The backend models financial account operations as ledger records rather than treating a mutable balance as the only source of truth. The Go service separates application APIs, core accounting and payment-provider boundaries."
            ],
            "flowSteps": [
              "REST Request",
              "Validation",
              "PostgreSQL Transaction",
              "Ledger Posting + Outbox",
              "Async Delivery"
            ]
          },
          {
            "id": "ledger",
            "index": "01",
            "title": "Accounting Invariants",
            "paragraphs": [
              "A double-entry model balances debit and credit entries for each posting. A database transaction aligns related state changes, while append-only financial records support auditability. This is a general engineering pattern rather than disclosure of private implementation."
            ]
          },
          {
            "id": "async",
            "index": "02",
            "title": "Event Durability",
            "paragraphs": [
              "Writing an outbox record in the same transaction as business state preserves an event for later delivery. A background worker can retry independently, and downstream consumers must tolerate redelivery rather than assume exact-once transport."
            ]
          },
          {
            "id": "scope",
            "index": "OUTCOME",
            "title": "Pre-launch Boundary",
            "paragraphs": [
              "The case study concerns pre-launch backend engineering. It does not claim live payment volume, regulatory approval, customer funds or measured production reliability."
            ]
          }
        ],
        "stack": [
          "Go",
          "chi",
          "PostgreSQL",
          "pgx",
          "REST",
          "Double-entry Ledger",
          "Transactional Outbox"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
  {
    "slug": "the99-web-modernization",
    "index": "09",
    "name": "The 99: Web Modernization",
    "subtitle": "Next.js Content Migration & Cloudflare Architecture",
    "domain": "Infrastructure",
    "role": "Software Engineering / Web Modernization",
    "timeline": "2026 migration implementation",
    "year": 2026,
    "description": "Next.js and TypeScript rebuild of a public website with a structured admin editor and Cloudflare Workers, D1 and R2 storage architecture.",
    "seoDescription": "Next.js and Cloudflare website modernization case study covering managed content, migration, D1 and R2 media storage.",
    "repoUrl": "https://github.com/delehq/the99",
    "caseStudySlug": "the99-web-modernization",
    "highlights": [
      "Next.js App Router content modernization",
      "Structured admin editor with revisions and audit records",
      "Cloudflare Workers, D1 and R2 platform configuration"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "content-and-cloudflare-migration",
        "index": "01",
        "title": "Content Modernization & Cloudflare Runtime",
        "shortSummary": "Rebuilding public site content on Next.js with a structured editor, revision controls and Cloudflare deployment architecture.",
        "seoDescription": "Rebuilding public site content on Next.js with a structured editor, revision controls and Cloudflare deployment architecture.",
        "readTimeMinutes": 5,
        "tags": [
          "Next.js",
          "Cloudflare",
          "D1",
          "R2",
          "Migration"
        ],
        "metrics": [],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "System Scope",
            "paragraphs": [
              "The migration retains existing public routes and content while introducing a typed Next.js runtime and structured administrative workflows. The approach separates migrated content from the public presentation and the management interface."
            ],
            "flowSteps": [
              "Source Content",
              "Sanitized Content Layer",
              "Next.js Rendering",
              "Cloudflare Workers",
              "D1 + R2"
            ]
          },
          {
            "id": "migration",
            "index": "01",
            "title": "Content Integrity",
            "paragraphs": [
              "The repository includes an audit and migration process for existing pages and assets. The editor supports known content fields, revision checks and audit records, reducing accidental overwrites as the site evolves."
            ]
          },
          {
            "id": "runtime",
            "index": "02",
            "title": "Storage and Deployment Boundaries",
            "paragraphs": [
              "Cloudflare Workers provide the deployment runtime, D1 persists managed documents, and R2 handles media. Versioned migrations precede deployment; the repository supplies TypeScript and isolated HTTP smoke checks."
            ]
          },
          {
            "id": "scope",
            "index": "OUTCOME",
            "title": "What Is and Is Not Established",
            "paragraphs": [
              "The implementation and deployment architecture are documented in the public repository. Full visual fidelity, enterprise rollout and complete commerce processing are not claimed; checkout remains inquiry-only."
            ]
          }
        ],
        "stack": [
          "Next.js",
          "React",
          "TypeScript",
          "OpenNext",
          "Cloudflare Workers",
          "D1",
          "R2"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
  {
    "slug": "energy-monitoring-prototype",
    "index": "10",
    "name": "Energy Monitoring Edge Prototype",
    "subtitle": "Go Edge, NestJS API and Python Intelligence",
    "domain": "Infrastructure",
    "role": "Software Engineering / Prototype",
    "timeline": "Prototype reviewed January 2027",
    "year": 2027,
    "description": "Early-stage multi-language energy monitoring software integrating a Go device-facing service, a NestJS API and Python forecasting services. Hardware integration and software validation remain in progress.",
    "seoDescription": "An early-stage energy monitoring software architecture combining Go edge services, NestJS APIs and Python forecasting services.",
    "caseStudySlug": "energy-monitoring-prototype",
    "highlights": [
      "Go device-facing service and local telemetry processing",
      "NestJS application backend and Python intelligence layer",
      "Hardware validation and end-to-end ingestion remain in progress"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "edge-and-cloud-separation",
        "index": "01",
        "title": "Edge Telemetry & Intelligence Boundaries",
        "shortSummary": "Early prototype software architecture separating device-facing telemetry, API responsibilities and analytics.",
        "seoDescription": "Early prototype software architecture separating device-facing telemetry, API responsibilities and analytics.",
        "readTimeMinutes": 5,
        "tags": [
          "Go",
          "IoT",
          "NestJS",
          "Python",
          "Telemetry"
        ],
        "metrics": [
          {
            "value": "3",
            "label": "Core languages",
            "context": "Go, TypeScript and Python services"
          },
          {
            "value": "Prototype",
            "label": "Engineering stage",
            "context": "Hardware and ingestion validation pending"
          }
        ],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Prototype Scope",
            "paragraphs": [
              "The software architecture explores a distributed energy monitoring system. It separates continuous device-facing work from application-level data handling and forecasting, so each subsystem can be developed and tested independently."
            ],
            "flowSteps": [
              "Device Interface",
              "Go Edge Service",
              "Telemetry Handoff",
              "NestJS Application API",
              "Python Analysis"
            ]
          },
          {
            "id": "edge",
            "index": "01",
            "title": "Edge and Application Responsibilities",
            "paragraphs": [
              "The edge layer is intended to collect readings and perform local processing. The application backend provides a place for registration and telemetry data, while the intelligence layer explores forecasting and recommendations."
            ]
          },
          {
            "id": "scope",
            "index": "OUTCOME",
            "title": "Validation Boundary",
            "paragraphs": [
              "This is an active prototype, not a deployed monitoring service. Hardware-specific register mapping, complete backend ingestion and an end-to-end field demonstration still need verification."
            ]
          }
        ],
        "stack": [
          "Go",
          "NestJS",
          "TypeScript",
          "Python",
          "IoT",
          "Telemetry"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
  {
    "slug": "bayflare",
    "index": "11",
    "name": "Bayflare",
    "subtitle": "TravelTech Backend & AI Itinerary Generation",
    "domain": "AI & Automation",
    "role": "Backend & AI Engineer",
    "timeline": "2026",
    "year": 2026,
    "description": "Owned the backend and AI itinerary generation engine for Bayflare, a travel and mobility platform supporting bookings, study and relocation, visa services, corporate travel, and personalized trip planning.",
    "seoDescription": "Bayflare engineering case study covering backend ownership and AI-powered personalized travel itinerary generation.",
    "liveUrl": "https://thebayflare.com/",
    "caseStudySlug": "bayflare",
    "highlights": [
      "Owned backend engineering for the travel and mobility platform",
      "Designed and built the AI itinerary generation engine",
      "Connected AI-driven trip planning with the backend experience"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "backend-and-ai-itinerary-generation",
        "index": "01",
        "title": "Backend Engineering & AI Itinerary Generation",
        "shortSummary": "Building the backend and AI engine that transforms a traveler’s request into a personalized itinerary.",
        "seoDescription": "Bayflare backend engineering and AI itinerary generation: ownership, travel planning workflow and integration scope.",
        "readTimeMinutes": 3,
        "tags": [
          "Backend Engineering",
          "AI Engineering",
          "TravelTech",
          "Itinerary Generation"
        ],
        "metrics": [],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "System Scope",
            "paragraphs": [
              "Bayflare brings travel services and mobility planning into one platform. The travel-planning experience lets a user describe a desired trip and receive an AI-generated itinerary.",
              "My engineering responsibility was the backend and the AI itinerary generation engine, from server-side functionality to the AI planning capability."
            ],
            "flowSteps": [
              "Travel Request",
              "Backend",
              "AI Itinerary Engine",
              "Generated Travel Plan"
            ]
          },
          {
            "id": "backend",
            "index": "01",
            "title": "Backend Ownership",
            "paragraphs": [
              "I was responsible for the platform’s backend development. This work included building the server-side capability that makes AI itinerary generation available as part of the travel planning experience."
            ]
          },
          {
            "id": "itinerary-generation",
            "index": "02",
            "title": "AI-Powered Itinerary Generation",
            "paragraphs": [
              "I built the AI engine that generates personalized travel plans from travelers’ requests. The feature turns a trip-planning prompt into an itinerary that users can use as a starting point for planning their journey."
            ]
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "Engineering Outcome",
            "paragraphs": [
              "The project demonstrates backend ownership combined with applied AI engineering in a real travel product."
            ]
          }
        ],
        "stack": [
          "Backend Engineering",
          "Generative AI",
          "Itinerary Generation",
          "TravelTech"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
  {
    "slug": "bookuncleses",
    "index": "12",
    "name": "Bookuncleses",
    "subtitle": "Creative Services Booking & Event Management",
    "domain": "Business Software",
    "role": "Full Stack Engineer (End-to-End Owner)",
    "timeline": "2026",
    "year": 2026,
    "description": "Built a photography, videography and event services website from the ground up, combining a public service catalogue, portfolio gallery, rate card and booking enquiries with event discovery and an administration interface.",
    "seoDescription": "Bookuncleses full-stack engineering: Next.js and Supabase service catalogue, booking enquiries and date availability, media gallery, event discovery and operational administration.",
    "liveUrl": "https://www.bookuncleses.com/",
    "caseStudySlug": "bookuncleses",
    "highlights": [
      "Responsive Next.js and Supabase application for creative services",
      "Service catalogue, date availability and structured booking enquiries",
      "Event discovery, portfolio gallery and configurable rate card",
      "Authenticated administration of bookings, services, events and content"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "booking-and-service-availability",
        "index": "01",
        "title": "Booking Experience & Service Availability",
        "shortSummary": "Connecting a public service catalogue and date availability to a structured customer booking enquiry.",
        "seoDescription": "Bookuncleses service booking experience, database-backed date availability and structured appointment enquiries built with Next.js and Supabase.",
        "readTimeMinutes": 3,
        "tags": [
          "Next.js",
          "Supabase",
          "Bookings",
          "React"
        ],
        "metrics": [],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Customer Journey",
            "paragraphs": [
              "Creative services need a clear customer-facing path from browsing offered services to checking available dates and submitting a booking enquiry. I built a responsive website that brings these interactions into a single customer experience."
            ],
            "flowSteps": [
              "Service Catalogue",
              "Rate Card",
              "Date Selection",
              "Server Availability Check",
              "Booking Enquiry"
            ]
          },
          {
            "id": "availability",
            "index": "01",
            "title": "Availability and Data Flow",
            "paragraphs": [
              "The booking experience uses a database-backed availability calendar. Next.js server actions check the requested date and validate booking details before creating a booking record in Supabase. This keeps the application’s data handling on the server while presenting a simple enquiry form to the customer."
            ]
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "Unified Service Experience",
            "paragraphs": [
              "The public site combines service descriptions, package details, a visual portfolio and a structured booking experience, so a customer can explore the business and provide the details needed for an enquiry in one place."
            ]
          }
        ],
        "stack": [
          "Next.js",
          "React",
          "TypeScript",
          "Supabase",
          "PostgreSQL"
        ],
        "updatedAt": "2027-01-02"
      },
      {
        "slug": "event-discovery-and-admin-operations",
        "index": "02",
        "title": "Event Discovery & Administration",
        "shortSummary": "Connecting published event listings and creative media with a dedicated operational administration interface.",
        "seoDescription": "Bookuncleses event discovery, configurable service catalogue, gallery management and authenticated administration.",
        "readTimeMinutes": 3,
        "tags": [
          "Event Discovery",
          "Content Management",
          "Supabase",
          "Cloudinary"
        ],
        "metrics": [],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Public and Admin Content",
            "paragraphs": [
              "The portal offers public event listings, photography and videography galleries, client testimonials and service packages. The business can maintain its content through dedicated administration screens rather than relying on changes to static pages."
            ]
          },
          {
            "id": "operations",
            "index": "01",
            "title": "Operational Administration",
            "paragraphs": [
              "The authenticated administration area supports booking and event management, gallery uploads, configurable gallery categories, editable service listings, testimonials and rate-card maintenance. The public pages read published business content and configured media through the relevant application data loaders.",
              "The application uses Supabase-authenticated administration, database-backed records and Cloudinary media uploads."
            ]
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "Content and Workflow Management",
            "paragraphs": [
              "The website provides a coherent public creative-services experience with dedicated tools for the business to maintain its catalogue, events, media and booking enquiries."
            ]
          }
        ],
        "stack": [
          "Next.js",
          "React",
          "TypeScript",
          "Supabase",
          "PostgreSQL",
          "Cloudinary"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
  {
    "slug": "creators-media",
    "index": "13",
    "name": "Creators Media",
    "subtitle": "Cinematic Videography Portfolio & Studio Booking Platform",
    "domain": "Business Software",
    "role": "Full Stack Developer",
    "timeline": "2026",
    "year": 2026,
    "description": "Designed and developed a cinematic portfolio and studio booking platform for an Abuja-based creative studio. The project combines an interactive media-rich public experience with full-day and half-day booking workflows, private client access, and a protected studio management system.",
    "seoDescription": "Creators Media engineering case study: Next.js motion-driven portfolio, media delivery, Supabase-backed studio CMS, timezone-aware bookings, and reservation management.",
    "liveUrl": "https://www.creatorsmedia.net/",
    "caseStudySlug": "creators-media",
    "highlights": [
      "Motion-rich, responsive public portfolio with cinematic media galleries",
      "Secure studio workspace for portfolio publishing and operational records",
      "Timezone-aware booking availability, buffered slots and temporary reservation holds",
      "Private client booking portal and studio-managed inquiry and quote workflows"
    ],
    "updatedAt": "2027-01-02",
    "topics": [
      {
        "slug": "cinematic-portfolio-and-studio-content",
        "index": "01",
        "title": "Cinematic Portfolio & Studio Content Management",
        "shortSummary": "Built an interactive creative portfolio with an authenticated content workspace, reusable project templates and separate draft/publication state.",
        "seoDescription": "Next.js, TypeScript, GSAP, Lenis and Three.js portfolio architecture with Supabase-backed content editing and Cloudflare R2 media.",
        "readTimeMinutes": 4,
        "tags": [
          "Next.js",
          "Creative Development",
          "Supabase",
          "Media"
        ],
        "metrics": [],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "A Media-First Creative Platform",
            "paragraphs": [
              "Creators Media needed a public showcase for wedding films, commercial productions and creative stories, with a clear route from project discovery to booking a studio session. I built the website around reusable project templates, responsive navigation and motion-rich media presentation."
            ]
          },
          {
            "id": "experience",
            "index": "01",
            "title": "Interactive Portfolio Experience",
            "paragraphs": [
              "Next.js and TypeScript provide the application structure. GSAP and Lenis handle authored scroll and transition motion, with Three.js supporting visual effects. The live portfolio includes category pages, project detail views and a project grid. Media assets use Cloudflare R2."
            ]
          },
          {
            "id": "studio",
            "index": "02",
            "title": "Protected Content & Operations",
            "paragraphs": [
              "I developed a Supabase-backed studio workspace for project content, gallery media, service listings and booking records. Draft content can be edited without changing the public site until publication. Revisions and private operational records stay separate.",
              "The owner dashboard verifies a Supabase user and studio-administrator membership on the server before allowing access. Studio write endpoints also check authorization independently."
            ]
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "A Maintainable Studio Website",
            "paragraphs": [
              "The public portfolio is live at creatorsmedia.net. The implemented architecture allows the studio to manage published work and operational information without editing the presentation code; no traffic or conversion metric is claimed."
            ]
          }
        ],
        "stack": [
          "Next.js",
          "TypeScript",
          "React",
          "GSAP",
          "Lenis",
          "Three.js",
          "Supabase",
          "PostgreSQL",
          "Cloudflare R2"
        ],
        "updatedAt": "2027-01-02"
      },
      {
        "slug": "booking-availability-and-studio-workflow",
        "index": "02",
        "title": "Booking Availability & Studio Workflow",
        "shortSummary": "Implemented booking inquiries, configurable availability, temporary reservation holds and private client access.",
        "seoDescription": "Creators Media booking architecture: timezone-aware availability, full- and half-day slots, reservation holds, overlap prevention and tokenized client access.",
        "readTimeMinutes": 4,
        "tags": [
          "Bookings",
          "PostgreSQL",
          "Supabase",
          "Scheduling"
        ],
        "metrics": [],
        "sections": [
          {
            "id": "overview",
            "index": "OVERVIEW",
            "title": "Managing Studio Availability",
            "paragraphs": [
              "A studio booking is more than a simple contact form: service duration, setup buffers and unavailable dates all affect whether a session can be reserved. I implemented the workflow from inquiry through studio approval and a private booking portal."
            ],
            "flowSteps": [
              "Select Service",
              "Check Availability",
              "Submit Inquiry",
              "Studio Review",
              "Quote & Approval",
              "Temporary Hold"
            ]
          },
          {
            "id": "availability",
            "index": "01",
            "title": "Timezone-Aware Scheduling",
            "paragraphs": [
              "The scheduling model supports configurable working hours, half-day and full-day coverage, shoot buffers, minimum notice and blocked dates. Wedding reservations use full-day slots. Pending inquiries are not reservations; approval opens a time-limited hold and active holds block competing availability.",
              "Database guards are designed to serialize relevant reservation updates and prevent overlapping approvals. Expired holds no longer block availability, and canceled bookings release their reservations."
            ]
          },
          {
            "id": "portal",
            "index": "02",
            "title": "Private Booking Access",
            "paragraphs": [
              "Booking creation validates inputs and availability on the server. Private client pages require a booking identifier and scoped bearer token. The studio can review inquiries, prepare quotes, approve or decline requests and manage reservations."
            ]
          },
          {
            "id": "outcome",
            "index": "OUTCOME",
            "title": "A Clear Studio Booking Workflow",
            "paragraphs": [
              "The workflow connects service discovery with structured studio review and reservation management. The scheduling model and client access are implemented in the application; no booking-volume or conversion metric is claimed."
            ]
          }
        ],
        "stack": [
          "Next.js",
          "TypeScript",
          "Supabase",
          "PostgreSQL"
        ],
        "updatedAt": "2027-01-02"
      }
    ]
  },
];

export function getAllBragProjects(): BragProject[] {
  return BRAG_PROJECTS;
}

export function getBragProject(projectSlug: string): BragProject | undefined {
  return BRAG_PROJECTS.find((p) => p.slug === projectSlug);
}

export function getBragTopic(
  projectSlug: string,
  topicSlug: string,
): { project: BragProject; topic: BragTopic } | undefined {
  const project = getBragProject(projectSlug);
  if (!project) return undefined;
  const topic = project.topics.find((t) => t.slug === topicSlug);
  if (!topic) return undefined;
  return { project, topic };
}

export function getAdjacentBragTopics(projectSlug: string, topicSlug: string) {
  const flat = BRAG_PROJECTS.flatMap((project) =>
    project.topics.map((topic) => ({ project, topic })),
  );
  const idx = flat.findIndex(
    (entry) =>
      entry.project.slug === projectSlug && entry.topic.slug === topicSlug,
  );
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx < flat.length - 1 ? flat[idx + 1] : null,
  };
}

export function getAllBragTopicParams(): Array<{
  project: string;
  topic: string;
}> {
  return BRAG_PROJECTS.flatMap((project) =>
    project.topics.map((topic) => ({
      project: project.slug,
      topic: topic.slug,
    })),
  );
}

export function getTotalBragTopicCount(): number {
  return BRAG_PROJECTS.reduce((sum, p) => sum + p.topics.length, 0);
}
