import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  defaultSettings,
  SettingsSchema,
  retryDelay,
} from "../../lib/bd/config";
import {
  canonicalUrl,
  opportunityFingerprint,
  OpportunityInput,
  qualifyLead,
  supportedUsdBudget,
  hasActiveBuyingIntent,
  hasBuyerContactEvidence,
} from "../../lib/bd/discovery";
import {
  boundaryIntent,
  prospectEmailAllowed,
  validateDraft,
  InboxEvent,
} from "../../lib/bd/conversations";
import { publicAddress, publicUrl } from "../../lib/bd/network";
import {
  qualifiedMeeting,
  slotExplicitlySelected,
} from "../../lib/bd/meetings";
import { sendEmail, verifyBridgeSignature } from "../../lib/bd/email";
import { plainText } from "../../lib/bd/google";
import type {
  Company,
  Contact,
  Opportunity,
  Message,
} from "../../lib/bd/types";

const company = {
  id: "company",
  name: "Fixture company",
  website: "https://example.com",
  domain: "example.com",
  country: "US",
  timezone: "America/New_York",
} as Company;
const contact = {
  id: "contact",
  role: "CTO",
  email: "cto@example.com",
  source_url: "https://example.com/team",
  evidence: "CTO — cto@example.com",
  verified_at: new Date().toISOString(),
} as Contact;
const lead: Opportunity = {
  id: "fixture",
  company_id: "company",
  contact_id: "contact",
  source_id: null,
  source_url: "https://example.com/project",
  fingerprint: "fixture",
  status: "new",
  score: null,
  score_breakdown: null,
  qualification_reason: null,
  qualified_at: null,
  discovered_at: new Date().toISOString(),
  last_interaction_at: null,
  next_action_at: null,
  title: "Backend API development contract",
  requirements:
    "Build an authenticated backend software API for the existing web application",
  estimated_value_usd: 10000,
  evidence: [
    { url: "https://example.com/opportunity", excerpt: "Open contract to build a backend API. Budget: USD 10000" },
  ],
  expires_at: null,
};
test("settings default to a paused simulation and reject invalid windows and limits", () => {
  assert.equal(defaultSettings().mode, "simulation");
  assert.equal(defaultSettings().paused, true);
  assert.equal(defaultSettings().minimum_deal_usd, 5000);
  assert.throws(() => SettingsSchema.parse({ daily_email_limit: -1 }));
  assert.throws(() =>
    SettingsSchema.parse({ sending_start_hour: 18, sending_end_hour: 9 }),
  );
  assert.throws(() => SettingsSchema.parse({ owner_timezone: "Made/Up" }));
});
test("deduplication normalizes tracking URLs and company/title variations", () => {
  assert.equal(
    canonicalUrl("https://example.com/project/?utm_source=feed#about"),
    "https://example.com/project",
  );
  assert.equal(
    opportunityFingerprint("www.EXAMPLE.com", "API — Development!"),
    opportunityFingerprint("example.com", "api development"),
  );
});
test("qualification cannot compensate for unknown budget, poor fit, absent contact or expiry", () => {
  const cfg = defaultSettings();
  assert.equal(qualifyLead(lead, company, contact, cfg).qualified, true);
  assert.equal(
    qualifyLead({ ...lead, estimated_value_usd: null }, company, contact, cfg)
      .qualified,
    false,
  );
  assert.equal(
    qualifyLead({ ...lead, estimated_value_usd: 4999 }, company, contact, cfg)
      .qualified,
    false,
  );
  assert.equal(qualifyLead(lead, company, null, cfg).qualified, false);
  assert.equal(qualifyLead(lead, company, {...contact, role: "Intern"}, cfg).qualified, false);
  assert.equal(qualifyLead({ ...lead, title: "Civil engineering contract", requirements: "Design the foundations for a new office building" }, company, contact, cfg).qualified, false);
  assert.equal(
    qualifyLead(
      { ...lead, expires_at: "2020-01-01T00:00:00Z" },
      company,
      contact,
      cfg,
    ).qualified,
    false,
  );
  assert.equal(
    qualifyLead(
      {
        ...lead,
        title: "Office cleaning",
        requirements: "Weekly office cleaning",
      },
      company,
      contact,
      cfg,
    ).qualified,
    false,
  );
});
test("discovery rejects invented contact evidence and unquoted budgets", () => {
  const input = {
    title: lead.title,
    source_url: "https://example.com/project",
    requirements: lead.requirements,
    company: { name: "Fixture", website: "https://example.com" },
    estimated_value_usd: 10000,
    budget_evidence: "Budget: USD 10,000",
    evidence: [
      {
        url: "https://example.com/project",
        excerpt: "Budget: USD 10,000 for a backend API",
      },
    ],
  };
  assert.ok(OpportunityInput.parse(input));
  assert.throws(() =>
    OpportunityInput.parse({ ...input, budget_evidence: "Invented budget" }),
  );
  assert.throws(() =>
    OpportunityInput.parse({
      ...input,
      contact: {
        email: "fake@example.com",
        source_url: "https://example.com/team",
        evidence: "No email here",
        lawful_basis: "business_interest",
      },
    }),
  );
});
test("commercial value and decision-maker roles must match literal evidence",()=>{
 assert.equal(supportedUsdBudget(10000,"Budget: USD 10,000"),true);
 assert.equal(supportedUsdBudget(10000,"Budget: USD 10k"),true);
 assert.equal(supportedUsdBudget(10000,"Budget: USD 100"),false);
 assert.equal(supportedUsdBudget(10000,"Budget: EUR 10,000"),false);
 assert.equal(supportedUsdBudget(null,null),true);
});
test("conversation hard boundaries survive pricing and opt-out requests", () => {
  for (const text of [
    "Unsubscribe me",
    "Please remove me",
    "Do not contact me again",
    "Stop emailing me",
  ])
    assert.equal(boundaryIntent(text), "unsubscribe");
  for (const text of [
    "Can you send a proposal?",
    "What is the pricing?",
    "Please sign our NDA",
    "Let's negotiate the contract",
  ])
    assert.equal(boundaryIntent(text), "human");
  assert.equal(boundaryIntent("No thanks, we are not interested"), "decline");
  assert.equal(boundaryIntent("Yes, can we meet next week?"), null);
  assert.equal(boundaryIntent("Automatic reply: out of office"), "automated");
});
test("outgoing validation rejects header injection, commitments and unsupported claims", () => {
  assert.throws(() =>
    validateDraft("Hello\r\nBcc: other@example.com", "Hello there"),
  );
  for (const body of [
    "We guarantee delivery by Friday",
    "Our clients include Apple",
    "We accept the contract",
    "This will cost $5000",
  ])
    assert.throws(() => validateDraft("Re: project", body));
  assert.doesNotThrow(() =>
    validateDraft(
      "Re: backend API",
      "Thanks for sharing the API requirements. Which existing systems will it connect to?",
    ),
  );
});
test("private-network and URL attacks fail before any source request", () => {
  for (const ip of [
    "127.0.0.1",
    "10.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "192.168.1.2",
    "100.64.0.1",
    "::1",
    "::ffff:127.0.0.1",
    "fc00::1",
  ])
    assert.equal(publicAddress(ip), false, ip);
  assert.equal(publicAddress("8.8.8.8"), true);
  for (const url of [
    "http://example.com",
    "https://127.0.0.1",
    "https://example.com:8443",
    "https://user:pass@example.com",
    "https://host.local",
  ])
    assert.throws(() => publicUrl(url));
});
test("signed inbox webhooks reject tampering, replay windows and weak secrets", () => {
  const body = '{"type":"inbound"}',
    id = "fixture-event-01",
    stamp = String(Math.floor(Date.now() / 1000)),
    secret = "test-secret-".repeat(4);
  const signature = createHmac("sha256", secret)
    .update(`${id}.${stamp}.${body}`)
    .digest("hex");
  assert.equal(verifyBridgeSignature(body, id, stamp, signature, secret), true);
  assert.equal(
    verifyBridgeSignature(body + "x", id, stamp, signature, secret),
    false,
  );
  assert.equal(
    verifyBridgeSignature(
      body,
      id,
      stamp,
      signature,
      secret,
      Date.now() + 600000,
    ),
    false,
  );
  assert.equal(
    verifyBridgeSignature(body, id, stamp, signature, "short"),
    false,
  );
});
test("inbox messages must identify the business recipient and authentication result", () => {
  assert.throws(() => InboxEvent.parse({ type: "inbound", text: "Hello" }));
  assert.throws(() =>
    InboxEvent.parse({
      type: "delivered",
      provider: "untrusted",
      provider_message_id: "x",
      occurred_at: new Date().toISOString(),
    }),
  );
  assert.equal(
    plainText({
      parts: [
        {
          mimeType: "text/plain",
          body: {
            data: Buffer.from("Previous conversation").toString("base64url"),
          },
        },
      ],
    }),
    "Previous conversation",
  );
});
test("proposed slots, unaccepted invitations and unqualified calls never count", () => {
  const meeting = {
    status: "confirmed" as const,
    attendee_accepted: true,
    qualification_snapshot: { qualified: true },
    starts_at: "2027-01-01T10:00:00Z",
    ends_at: "2027-01-01T10:30:00Z",
  };
  assert.equal(qualifiedMeeting(meeting), true);
  assert.equal(qualifiedMeeting({ ...meeting, status: "proposed" }), false);
  assert.equal(
    qualifiedMeeting({ ...meeting, attendee_accepted: false }),
    false,
  );
  assert.equal(
    qualifiedMeeting({
      ...meeting,
      qualification_snapshot: { qualified: false },
    }),
    false,
  );
});
test("calendar selection requires explicit consent to an exact previously offered time", () => {
  const slot = "2027-01-01T10:00:00.000Z";
  assert.equal(slotExplicitlySelected(`yes ${slot}`, slot), true);
  assert.equal(
    slotExplicitlySelected(`Please don't book ${slot}`, slot),
    false,
  );
  assert.equal(
    slotExplicitlySelected(`yes ${slot}\nOn Monday someone wrote:\n>old`, slot),
    true,
  );
  assert.equal(slotExplicitlySelected("Yes, next Friday", slot), false);
});
test("simulation cannot invoke a real outbound provider even with configured credentials", async () => {
  const previous = process.env.BD_PRODUCTION_ENABLED;
  process.env.BD_PRODUCTION_ENABLED = "false";
  let called = false;
  try {
    await assert.rejects(
      sendEmail({} as Message, "DeleDev", async () => {
        called = true;
        return new Response();
      }),
      /disabled/,
    );
    assert.equal(called, false);
  } finally {
    if (previous === undefined) delete process.env.BD_PRODUCTION_ENABLED;
    else process.env.BD_PRODUCTION_ENABLED = previous;
  }
});
test("retry backoff grows, is bounded, and supports jitter", () => {
  assert.equal(retryDelay(1, 0), 30000);
  assert.equal(retryDelay(2, 0), 60000);
  assert.ok(retryDelay(99, 0) <= 3600000);
  assert.equal(retryDelay(1, 0.5), 35000);
});

test("map targets and guessed buyer identities cannot qualify", () => {
  const cfg = defaultSettings();
  assert.equal(hasActiveBuyingIntent({...lead,source_url:"https://www.openstreetmap.org/node/123"}),false);
  assert.equal(hasActiveBuyingIntent({...lead,evidence:[{url:lead.source_url,excerpt:"DeleDev target project estimate: USD 8000"}]}),false);
  assert.equal(qualifyLead({...lead,source_url:"https://www.openstreetmap.org/node/123"},company,contact,cfg).qualified,false);
  assert.equal(hasBuyerContactEvidence(company.website,{...contact,role:"Owner",evidence:"Owner public business contact: cto@example.com"}),false);
  assert.equal(hasBuyerContactEvidence(company.website,{...contact,source_url:"https://unrelated.org/contact"}),false);
  assert.equal(hasBuyerContactEvidence(company.website,{...contact,email:"support@example.com",evidence:"CTO support@example.com"}),false);
});
test("prospect sends require opt-in or an actual inbound reply",()=>{
  assert.equal(prospectEmailAllowed("initial","business_interest",null),false);
  assert.equal(prospectEmailAllowed("followup","business_interest",null),false);
  assert.equal(prospectEmailAllowed("reply","business_interest",null),false);
  assert.equal(prospectEmailAllowed("reply","business_interest",new Date().toISOString()),true);
  assert.equal(prospectEmailAllowed("initial","consent",null),true);
});
