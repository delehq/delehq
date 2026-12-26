import { createHash } from "node:crypto";
import { resolveMx } from "node:dns/promises";
import { z } from "zod";
import { checked, enqueue, settings, type Store } from "./store";
import { isTimezone, PermanentError, DeferredError } from "./config";
import { publicUrl, fetchPermittedJson } from "./network";
import type { Task, Company, Opportunity, Contact } from "./types";
import { completeJson } from "./ai";

const Https = z
  .string()
  .max(2000)
  .refine((v) => {
    try {
      publicUrl(v);
      return true;
    } catch {
      return false;
    }
  });
export function supportedUsdBudget(value:number|null,quote:string|null) {
  if(value===null)return true;
  return [...(quote??"").matchAll(/(?:USD|US\$)\s*(\d[\d,]*(?:\.\d+)?)(?:\s*(k|m)\b)?/gi)].some(match=>Number(match[1].replaceAll(",",""))*(match[2]?.toLowerCase()==="k"?1000:match[2]?.toLowerCase()==="m"?1000000:1)===value);
}
export const OpportunityInput = z
  .object({
    title: z.string().trim().min(5).max(250),
    source_url: Https,
    requirements: z.string().min(20).max(12000),
    company: z.object({
      name: z.string().min(2).max(200),
      website: Https,
      industry: z.string().max(100).nullable().default(null),
      country: z
        .string()
        .regex(/^[A-Z]{2}$/)
        .nullable()
        .default(null),
      timezone: z.string().refine(isTimezone).nullable().default(null),
      description: z.string().max(1500).nullable().default(null),
    }),
    estimated_value_usd: z.number().nonnegative().nullable().default(null),
    budget_evidence: z.string().max(2000).nullable().default(null),
    expires_at: z.iso.datetime().nullable().default(null),
    contact: z
      .object({
        name: z.string().max(200).nullable().default(null),
        role: z.string().max(200).nullable().default(null),
        email: z
          .email()
          .max(250)
          .transform((v) => v.toLowerCase()),
        source_url: Https,
        evidence: z.string().min(10).max(4000),
        lawful_basis: z.enum(["consent", "business_interest", "inquiry"]),
      })
      .nullable()
      .default(null),
    evidence: z
      .array(z.object({ url: Https, excerpt: z.string().min(10).max(5000) }))
      .min(1)
      .max(20),
  })
  .refine(
    (v) =>
      v.estimated_value_usd === null ||
      Boolean(
        v.budget_evidence &&
        supportedUsdBudget(v.estimated_value_usd,v.budget_evidence) &&
        v.evidence.some((e) => e.excerpt.includes(v.budget_evidence!)),
      ),
    "Budget must have an exact supplied evidence quotation",
  )
  .refine(
    (v) =>
      !v.contact || v.contact.evidence.toLowerCase().includes(v.contact.email),
    "Contact evidence must contain the public email address",
  )
  .refine(
    v=>!v.contact?.role||v.contact.evidence.toLowerCase().includes(v.contact.role.toLowerCase()),
    "Decision-maker role must be quoted in contact evidence",
  );
export type DiscoveredOpportunity = z.infer<typeof OpportunityInput>;
export function canonicalUrl(raw: string) {
  const u = publicUrl(raw);
  u.hash = "";
  for (const key of [...u.searchParams.keys()])
    if (/^(utm_|fbclid|gclid)/i.test(key)) u.searchParams.delete(key);
  u.searchParams.sort();
  u.pathname = u.pathname.replace(/\/$/, "") || "/";
  return u.toString();
}
export function opportunityFingerprint(domain: string, title: string) {
  return createHash("sha256")
    .update(
      `${domain.toLowerCase().replace(/^www\./, "")}:${title
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim()}`,
    )
    .digest("hex");
}
export async function ingestOpportunity(
  db: Store,
  input: DiscoveredOpportunity,
  sourceId?: string,
) {
  if (input.expires_at && Date.parse(input.expires_at) <= Date.now())
    return null;
  const hostDomain = new URL(input.company.website).hostname
    .toLowerCase()
    .replace(/^www\./, "");
  const domain =
    hostDomain === "maps.google.com" ||
    hostDomain === "google.com" ||
    hostDomain === "openstreetmap.org"
      ? `${hostDomain}/${createHash("sha256").update(input.company.name.toLowerCase()).digest("hex").slice(0, 12)}`
      : hostDomain;
  const fingerprint = opportunityFingerprint(domain, input.title);
  const duplicate = checked(
    await db
      .from("bd_opportunities")
      .select("id")
      .or(`fingerprint.eq.${fingerprint}`)
      .maybeSingle(),
  );
  if (duplicate) return duplicate.id;
  const company = checked(
    await db
      .from("bd_companies")
      .upsert({ name:input.company.name,website:input.company.website,domain,...Object.fromEntries(Object.entries(input.company).filter(([key,value])=>!["name","website"].includes(key)&&value!==null)) }, { onConflict: "domain" })
      .select()
      .single(),
  );
  let contactId: string | null = null;
  if (input.contact) {
    const existing = checked(
      await db
        .from("bd_contacts")
        .select("id,company_id")
        .eq("email", input.contact.email)
        .maybeSingle(),
    );
    if (existing && existing.company_id !== company.id)
      throw new PermanentError(
        "Contact is already associated with a different company",
      );
    const contact = checked(
      await db
        .from("bd_contacts")
        .upsert(
          {
            ...input.contact,
            company_id: company.id,
            verified_at: new Date().toISOString(),
          },
          { onConflict: "email" },
        )
        .select()
        .single(),
    );
    contactId = contact.id;
  }
  const inserted = await db
    .from("bd_opportunities")
    .insert({
      company_id: company.id,
      contact_id: contactId,
      source_id: sourceId,
      source_url: canonicalUrl(input.source_url),
      fingerprint,
      title: input.title,
      requirements: input.requirements,
      estimated_value_usd: input.estimated_value_usd,
      evidence: input.evidence,
      expires_at: input.expires_at,
    })
    .select()
    .single();
  if (inserted.error?.code === "23505") {
    const found = checked(
      await db
        .from("bd_opportunities")
        .select("id")
        .eq("fingerprint", fingerprint)
        .maybeSingle(),
    );
    if (found) return found.id;
    return checked(
      await db
        .from("bd_opportunities")
        .select("id")
        .eq("source_url", canonicalUrl(input.source_url))
        .single(),
    ).id;
  }
  const lead = checked(inserted);
  await enqueue(
    db,
    "research",
    { opportunity_id: lead.id },
    `research:${lead.id}`,
  );
  return lead.id;
}
const SearchResults = z.object({
  web: z
    .object({
      results: z
        .array(
          z.object({
            title: z.string(),
            url: z.string().url(),
            description: z.string().default(""),
            extra_snippets: z.array(z.string()).optional(),
          }),
        )
        .max(50),
    })
    .optional(),
});
const TavilyResults = z.object({
  results: z
    .array(
      z.object({
        title: z.string(),
        url: z.string().url(),
        content: z.string().default(""),
      }),
    )
    .max(50)
    .default([]),
});
const GooglePlacesResults = z.object({
  places: z
    .array(
      z.object({
        id: z.string(),
        displayName: z.object({ text: z.string() }).optional(),
        formattedAddress: z.string().optional(),
        websiteUri: z.string().optional(),
        internationalPhoneNumber: z.string().optional(),
        rating: z.number().optional(),
        userRatingCount: z.number().optional(),
        googleMapsUri: z.string().url().optional(),
        primaryTypeDisplayName: z.object({ text: z.string() }).optional(),
      }),
    )
    .max(20)
    .default([]),
});

async function fetchPublicHtml(target: string, timeoutMs = 8000): Promise<{
  ok: boolean;
  status: number;
  ms: number;
  text: string;
} | null> {
  try {
    const u = publicUrl(target);
    const start = Date.now();
    const res = await fetch(u.toString(), {
      headers: {
        "User-Agent": "DeleDevBot/1.0 (+https://www.deledev.com/privacy)",
        Accept: "text/html,text/plain;q=0.9,*/*;q=0.1",
      },
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
    });
    const ms = Date.now() - start;
    const reader = res.body?.getReader();
    if (!reader) return { ok: res.ok, status: res.status, ms, text: "" };
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      chunks.push(value);
      if (size >= 200000) {
        await reader.cancel();
        break;
      }
    }
    return {
      ok: res.ok,
      status: res.status,
      ms,
      text: Buffer.concat(chunks).toString("utf8"),
    };
  } catch {
    return null;
  }
}

function extractPublicEmails(html: string): string[] {
  const found = new Set<string>();
  const isBadEmail = (email: string) => {
    const [local, domain] = email.split("@");
    if (!local || !domain || !domain.includes(".")) return true;
    const tld = domain.split(".").pop() ?? "";
    // Reject mangled TLDs like ".ukphone" or ".comwww"
    if (tld.length < 2 || tld.length > 6 || !/^[a-z]+$/.test(tld)) return true;
    if (
      /^(?:no-?reply|donotreply|mailer-daemon|postmaster|abuse|privacy|legal|dpo|firstname|lastname|first|last|firstl|flast|first\.?last|jdoe|john\.?doe|jane\.?doe|yourname|username|example|test|name)$/i.test(
        local,
      )
    )
      return true;
    if (
      /\.(?:png|jpe?g|gif|svg|webp|ico|css|js|woff2?)$/i.test(email) ||
      /(?:example\.com|sentry\.io|wixpress\.com|wordpress\.org|w3\.org|schema\.org|googleapis\.com|cloudflare\.com)/i.test(
        email,
      )
    )
      return true;
    return false;
  };

  // 1. Prefer explicit mailto: links (cleanest, never glued to adjacent text)
  for (const m of html.matchAll(
    /mailto:([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,6})/gi,
  )) {
    const email = m[1].toLowerCase();
    if (!isBadEmail(email)) found.add(email);
  }

  // 2. Strip HTML tags into spaces before regex scanning so adjacent tags never glue text onto TLDs
  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  for (const m of textOnly.matchAll(
    /\b([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,6})\b/gi,
  )) {
    const email = m[1].toLowerCase();
    if (!isBadEmail(email)) found.add(email);
  }
  return [...found];
}

async function hasValidMx(email: string): Promise<boolean> {
  const domain = email.split("@")[1];
  if (!domain) return false;
  try {
    const records = await resolveMx(domain);
    return records.length > 0;
  } catch {
    return false;
  }
}

async function firstDeliverableEmail(emails: string[]): Promise<string | null> {
  for (const email of emails.slice(0, 5)) {
    if (await hasValidMx(email)) return email;
  }
  return null;
}

function extractBusinessSummary(html: string): string | null {
  const decode = (s: string) =>
    s
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decode(titleMatch[1]).slice(0, 140) : "";
  const metaMatch =
    html.match(
      /<meta[^>]+(?:name=["']description["']|property=["']og:description["'])[^>]+content=["']([^"']{15,400})["']/i,
    ) ||
    html.match(
      /<meta[^>]+content=["']([^"']{15,400})["'][^>]+(?:name=["']description["']|property=["']og:description["'])/i,
    );
  const meta = metaMatch ? decode(metaMatch[1]).slice(0, 320) : "";
  const stripped = decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  ).slice(0, 500);
  const combined = [title, meta, stripped]
    .filter(Boolean)
    .join(" — ")
    .slice(0, 1000);
  return combined.length >= 20 ? combined : null;
}

async function auditPublicSite(rawUrl: string): Promise<{
  email: string | null;
  emailSource: string;
  findings: string[];
  summary: string | null;
}> {
  const site = publicUrl(rawUrl);
  const findings: string[] = [];
  if (site.protocol === "http:") findings.push("Site runs without HTTPS");

  // Respect robots.txt root disallow before fetching site pages
  const robots = await fetchPublicHtml(`${site.origin}/robots.txt`, 4000);
  if (
    robots?.ok &&
    /user-agent:\s*\*[\s\S]*?disallow:\s*\/\s*$/im.test(robots.text)
  ) {
    return {
      email: null,
      emailSource: site.toString(),
      findings: ["Website disallows automated inspection via robots.txt"],
      summary: null,
    };
  }

  const home = await fetchPublicHtml(site.toString(), 8000);
  if (!home || !home.ok) {
    findings.push(
      home ? `Website returned HTTP ${home.status}` : "Website unreachable or timed out",
    );
    return { email: null, emailSource: site.toString(), findings, summary: null };
  }
  const summary = extractBusinessSummary(home.text);
  if (home.ms > 3000) findings.push(`Slow page load (${Math.round(home.ms / 100) / 10}s)`);
  if (!/<meta[^>]+name=["']viewport["']/i.test(home.text))
    findings.push("Missing mobile viewport configuration");
  if (!/\b(book online|schedule|client portal|customer portal|live chat|sign in|login)\b/i.test(home.text))
    findings.push("No online booking, portal, or workflow automation detected");

  const homeEmail = await firstDeliverableEmail(extractPublicEmails(home.text));
  if (homeEmail) {
    return { email: homeEmail, emailSource: site.toString(), findings, summary };
  }

  // Try /contact once to find a public business email
  const contactUrl = `${site.origin}/contact`;
  const contactPage = await fetchPublicHtml(contactUrl, 6000);
  if (contactPage?.ok) {
    const contactEmail = await firstDeliverableEmail(
      extractPublicEmails(contactPage.text),
    );
    if (contactEmail) {
      return { email: contactEmail, emailSource: contactUrl, findings, summary };
    }
  }
  return { email: null, emailSource: site.toString(), findings, summary };
}

async function lookupNoWebsiteEmail(
  name: string,
  address: string,
): Promise<{ email: string; sourceUrl: string; excerpt: string } | null> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return null;
  try {
    const city = address.split(",").slice(-2).join(" ").trim();
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `"${name}" ${city} email contact`,
        max_results: 3,
        search_depth: "basic",
        exclude_domains: [
          "rocketreach.co",
          "zoominfo.com",
          "apollo.io",
          "signalhire.com",
          "lusha.com",
          "contactout.com",
          "hunter.io",
          "leadiq.com",
          "adapt.io",
          "skrapp.io",
          "clearbit.com",
          "emailformat.com",
        ],
      }),
      signal: AbortSignal.timeout(12000),
      redirect: "error",
    });
    if (!res.ok) return null;
    const raw = TavilyResults.parse(await res.json());
    for (const r of raw.results) {
      const validEmail = await firstDeliverableEmail(
        extractPublicEmails(r.content),
      );
      if (validEmail) {
        return {
          email: validEmail,
          sourceUrl: r.url,
          excerpt: r.content.slice(0, 600),
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function fetchGoogleMapsPlaces(
  db: Store,
  sourceId: string,
  sourceUrl: URL,
): Promise<DiscoveredOpportunity[]> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey)
    throw new DeferredError(
      "Google Maps Places API key (GOOGLE_MAPS_API_KEY) is required for this source",
      3600000,
    );
  const now = new Date();
  const monthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  ).toISOString();
  const monthlyLimit = 900;
  const usedRes = await db
    .from("bd_audit")
    .select("id", { count: "exact", head: true })
    .eq("action", "google_maps_call")
    .gte("created_at", monthStart);
  if (usedRes.error)
    throw new Error(`Could not check Google Maps monthly quota: ${usedRes.error.message}`);
  if ((usedRes.count ?? 0) >= monthlyLimit)
    throw new DeferredError(
      `Monthly Google Maps free-tier safety cap (${monthlyLimit}/1000) reached; resuming next month`,
      86400000,
    );
  const query = sourceUrl.searchParams.get("q")?.trim();
  if (!query)
    throw new PermanentError("Google Maps source URL requires a ?q= query");
  const max = Math.min(
    20,
    Math.max(1, Number(sourceUrl.searchParams.get("max") || 10)),
  );
  const country =
    sourceUrl.searchParams.get("country")?.toUpperCase().slice(0, 2) || null;
  const tz = sourceUrl.searchParams.get("tz") || null;
  const targetUsd = Number(sourceUrl.searchParams.get("target_usd") || 0);
  const hasTargetUsd = Number.isFinite(targetUsd) && targetUsd >= 1000;
  const minReviews = Math.max(
    0,
    Number(sourceUrl.searchParams.get("min_reviews") || 5),
  );

  // Record the call before fetching so even failed attempts count conservatively against the 900/month cap.
  checked(
    await db.from("bd_audit").insert({
      actor: "worker",
      action: "google_maps_call",
      entity_id: sourceId,
      detail: { query, max },
    }),
  );

  const response = await fetch(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.websiteUri,places.internationalPhoneNumber,places.rating,places.userRatingCount,places.googleMapsUri,places.primaryTypeDisplayName",
      },
      body: JSON.stringify({ textQuery: query, maxResultCount: max }),
      signal: AbortSignal.timeout(20000),
      redirect: "error",
    },
  );
  if (!response.ok)
    throw new Error(`Google Places API returned HTTP ${response.status}`);
  const raw = GooglePlacesResults.parse(await response.json());
  const out: DiscoveredOpportunity[] = [];

  for (const place of raw.places) {
    const name = place.displayName?.text?.trim() ?? "";
    if (name.length < 2) continue;
    const reviews = place.userRatingCount ?? 0;
    if (reviews < minReviews) continue;

    const mapsUrl =
      place.googleMapsUri ||
      `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(place.id)}`;
    const address = place.formattedAddress || "";
    const phone = place.internationalPhoneNumber || "None listed";
    const category = place.primaryTypeDisplayName?.text || "Business";
    const ratingStr =
      place.rating !== undefined
        ? `${place.rating}★ (${reviews} reviews)`
        : `${reviews} reviews`;

    let email: string | null = null;
    let emailSource = mapsUrl;
    let findings: string[] = [];
    let companyWebsite = mapsUrl;

    if (place.websiteUri) {
      try {
        companyWebsite = safeHttps(place.websiteUri, mapsUrl);
        const audit = await auditPublicSite(companyWebsite);
        email = audit.email;
        emailSource = audit.emailSource;
        findings = audit.findings;
      } catch {
        findings = ["Listed website could not be inspected"];
      }
    } else {
      findings = ["No official website listed on Google Maps"];
      if (reviews >= 10) {
        const lookup = await lookupNoWebsiteEmail(name, address);
        if (lookup) {
          email = lookup.email;
          emailSource = lookup.sourceUrl;
        }
      }
    }

    const noSiteTag = place.websiteUri ? "" : "[No Website] ";
    const title = `${noSiteTag}Web Application & Automation Opportunity — ${name} (${category})`.slice(
      0,
      250,
    );
    const budgetQuote = hasTargetUsd
      ? `DeleDev target project estimate: USD ${Math.round(targetUsd)}`
      : null;
    const requirements = [
      `Google Maps Business: ${name} (${category}, ${ratingStr}).`,
      address ? `Address: ${address}.` : null,
      `Phone: ${phone}.`,
      place.websiteUri
        ? `Website: ${companyWebsite}. Audit findings: ${findings.join("; ") || "Custom web application and business automation opportunity"}.`
        : "No website listed on Google Maps — opportunity for custom web application, online booking/portal, and workflow automation.",
      budgetQuote,
    ]
      .filter(Boolean)
      .join(" ");

    const parsed = OpportunityInput.safeParse({
      title,
      source_url: mapsUrl,
      requirements,
      company: {
        name: name.slice(0, 200),
        website: companyWebsite,
        industry: category.slice(0, 100),
        country: country && /^[A-Z]{2}$/.test(country) ? country : null,
        timezone: tz && isTimezone(tz) ? tz : null,
      },
      estimated_value_usd: hasTargetUsd ? Math.round(targetUsd) : null,
      budget_evidence: budgetQuote,
      expires_at: null,
      contact: email
        ? {
            name: null,
            role: "Owner",
            email,
            source_url: safeHttps(emailSource, mapsUrl),
            evidence: `Owner public business contact: ${email}`,
            lawful_basis: "business_interest" as const,
          }
        : null,
      evidence: [
        {
          url: mapsUrl,
          excerpt: requirements.slice(0, 4500),
        },
      ],
    });
    if (parsed.success) out.push(parsed.data);
  }
  return out;
}

const OverpassResults = z.object({
  elements: z
    .array(
      z.object({
        type: z.enum(["node", "way", "relation"]),
        id: z.number(),
        tags: z.record(z.string(), z.string()).optional(),
      }),
    )
    .max(50)
    .default([]),
});

async function fetchOpenStreetMap(
  sourceUrl: URL,
): Promise<DiscoveredOpportunity[]> {
  const bbox = sourceUrl.searchParams.get("bbox")?.trim();
  if (!bbox || !/^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(bbox))
    throw new PermanentError(
      "OpenStreetMap source URL requires a valid ?bbox=south,west,north,east",
    );
  const tag = sourceUrl.searchParams.get("tag")?.trim() || "office";
  if (!/^[a-z_]{2,30}$/.test(tag))
    throw new PermanentError("Invalid OpenStreetMap tag");
  const values = sourceUrl.searchParams.get("values")?.trim() || "";
  if (values && !/^[a-z0-9_|]{2,150}$/.test(values))
    throw new PermanentError("Invalid OpenStreetMap tag values");
  const max = Math.min(
    15,
    Math.max(1, Number(sourceUrl.searchParams.get("max") || 10)),
  );
  const country =
    sourceUrl.searchParams.get("country")?.toUpperCase().slice(0, 2) || null;
  const tz = sourceUrl.searchParams.get("tz") || null;
  const targetUsd = Number(sourceUrl.searchParams.get("target_usd") || 0);
  const hasTargetUsd = Number.isFinite(targetUsd) && targetUsd >= 1000;

  const filter = values ? `["${tag}"~"${values}"]` : `["${tag}"]`;
  const ql = `[out:json][timeout:15];nwr${filter}["name"](${bbox});out center ${max * 2};`;

  const mirrors = [
    "https://z.overpass-api.de/api/interpreter",
    "https://overpass-api.de/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
  ];
  let rawData: unknown = null;
  let lastStatus = 0;
  for (const endpoint of mirrors) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "DeleDevBot/1.0 (+https://www.deledev.com/privacy)",
        },
        body: `data=${encodeURIComponent(ql)}`,
        signal: AbortSignal.timeout(18000),
        redirect: "error",
      });
      lastStatus = res.status;
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.elements) && json.elements.length > 0) {
          rawData = json;
          break;
        }
        if (!rawData) rawData = json;
      }
    } catch {
      continue;
    }
  }
  if (!rawData)
    throw new Error(`OpenStreetMap Overpass unavailable (HTTP ${lastStatus || "timeout"})`);

  const raw = OverpassResults.parse(rawData);
  const out: DiscoveredOpportunity[] = [];
  for (const el of raw.elements) {
    const tags = el.tags ?? {};
    const name = tags.name?.trim() ?? "";
    if (name.length < 2) continue;
    const osmUrl = `https://www.openstreetmap.org/${el.type}/${el.id}`;
    const rawWebsite = tags.website || tags["contact:website"] || "";
    const osmEmail = (tags.email || tags["contact:email"] || "")
      .trim()
      .toLowerCase();
    const phone = tags.phone || tags["contact:phone"] || "None listed";
    const category = tags[tag] || "Business";
    const address = [
      tags["addr:housenumber"],
      tags["addr:street"],
      tags["addr:city"],
      tags["addr:postcode"],
    ]
      .filter(Boolean)
      .join(", ");

    let email: string | null =
      osmEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(osmEmail) ? osmEmail : null;
    let emailSource = osmUrl;
    let findings: string[] = [];
    let siteSummary: string | null = null;
    let companyWebsite = osmUrl;

    if (rawWebsite) {
      try {
        companyWebsite = safeHttps(rawWebsite, osmUrl);
        const audit = await auditPublicSite(companyWebsite);
        if (!email && audit.email) {
          email = audit.email;
          emailSource = audit.emailSource;
        }
        findings = audit.findings;
        siteSummary = audit.summary;
      } catch {
        findings = ["Listed website could not be inspected"];
      }
    } else {
      findings = ["No public website found"];
      if (!email) {
        const lookup = await lookupNoWebsiteEmail(name, address || (country ?? ""));
        if (lookup) {
          email = lookup.email;
          emailSource = lookup.sourceUrl;
        }
      }
    }

    const noSiteTag = rawWebsite ? "" : "[No Website] ";
    const title = `${noSiteTag}Software & Workflow Automation Opportunity — ${name} (${category})`.slice(
      0,
      250,
    );
    const budgetQuote = hasTargetUsd
      ? `DeleDev target project estimate: USD ${Math.round(targetUsd)}`
      : null;
    const requirements = [
      `Company: ${name} (${category}).`,
      siteSummary ? `Business overview: ${siteSummary}.` : null,
      address ? `Location: ${address}.` : null,
      `Phone: ${phone}.`,
      rawWebsite
        ? `Website: ${companyWebsite}. Technical & workflow notes: ${findings.join("; ") || "Custom software, internal workflow automation, and digital platform modernization opportunity"}.`
        : "No public website detected — opportunity for custom web application, client portal, and workflow automation.",
      budgetQuote,
    ]
      .filter(Boolean)
      .join(" ");

    const parsed = OpportunityInput.safeParse({
      title,
      source_url: osmUrl,
      requirements,
      company: {
        name: name.slice(0, 200),
        website: companyWebsite,
        industry: category.slice(0, 100),
        country: country && /^[A-Z]{2}$/.test(country) ? country : null,
        timezone: tz && isTimezone(tz) ? tz : null,
        description: siteSummary,
      },
      estimated_value_usd: hasTargetUsd ? Math.round(targetUsd) : null,
      budget_evidence: budgetQuote,
      expires_at: null,
      contact: email
        ? {
            name: null,
            role: "Owner",
            email,
            source_url: safeHttps(emailSource, osmUrl),
            evidence: `Owner public business contact: ${email}`,
            lawful_basis: "business_interest" as const,
          }
        : null,
      evidence: [
        {
          url: osmUrl,
          excerpt: requirements.slice(0, 4500),
        },
      ],
    });
    if (parsed.success) out.push(parsed.data);
    if (out.length >= max) break;
  }
  return out;
}

const SOFTWARE_RE =
  /\b(software|web app|web application|mobile app|api|cloud|devops|artificial intelligence|\bai\b|automation|digital platform|moderni[sz]ation|saas|backend|full[- ]?stack|(?:web|customer|client|online|digital|custom) portal)\b/i;

function safeHttps(raw: string | null | undefined, fallback: string): string {
  if (!raw) return fallback;
  try {
    const u = raw.startsWith("http") ? raw : `https://${raw}`;
    publicUrl(u);
    return u;
  } catch {
    return fallback;
  }
}

async function fetchUkFindATender(sourceUrl: URL): Promise<DiscoveredOpportunity[]> {
  const isContractsFinder =
    sourceUrl.hostname === "www.contractsfinder.service.gov.uk";
  const fetchUrl = new URL(sourceUrl.toString());
  if (!fetchUrl.searchParams.has("stages"))
    fetchUrl.searchParams.set("stages", "tender");
  if (isContractsFinder) {
    if (!fetchUrl.searchParams.has("size"))
      fetchUrl.searchParams.set("size", "100");
    if (!fetchUrl.searchParams.has("publishedFrom")) {
      const twoWeeksAgo = new Date(Date.now() - 14 * 86400000)
        .toISOString()
        .slice(0, 19) + "Z";
      fetchUrl.searchParams.set("publishedFrom", twoWeeksAgo);
    }
  } else {
    if (!fetchUrl.searchParams.has("limit"))
      fetchUrl.searchParams.set("limit", "50");
    if (!fetchUrl.searchParams.has("updatedFrom")) {
      const weekAgo = new Date(Date.now() - 7 * 86400000)
        .toISOString()
        .slice(0, 19) + "Z";
      fetchUrl.searchParams.set("updatedFrom", weekAgo);
    }
  }
  const raw = (await fetchPermittedJson(fetchUrl.toString(), 4000000)) as {
    releases?: Array<{
      ocid?: string;
      id?: string;
      buyer?: { name?: string };
      tender?: {
        title?: string;
        description?: string;
        value?: { amount?: number; currency?: string };
        tenderPeriod?: { endDate?: string };
        classification?: { id?: string };
        items?: Array<{ classification?: { id?: string } }>;
      };
      parties?: Array<{
        name?: string;
        roles?: string[];
        identifier?: { uri?: string };
        contactPoint?: { name?: string; email?: string; url?: string };
      }>;
    }>;
  };
  const out: DiscoveredOpportunity[] = [];
  for (const rel of raw.releases ?? []) {
    const title = rel.tender?.title?.trim() ?? "";
    const desc = rel.tender?.description?.trim() ?? "";
    const cpvs = [
      rel.tender?.classification?.id,
      ...(rel.tender?.items ?? []).map((i) => i.classification?.id),
    ].filter((c): c is string => Boolean(c));
    const isSoftware =
      cpvs.some((c) => c.startsWith("72") || c.startsWith("48")) ||
      SOFTWARE_RE.test(title);
    if (!isSoftware || title.length < 5) continue;

    const noticeUrl = isContractsFinder
      ? rel.id
        ? `https://www.contractsfinder.service.gov.uk/Notice/${encodeURIComponent(rel.id.split("-")[0])}`
        : `https://www.contractsfinder.service.gov.uk/Search/Results`
      : rel.id
        ? `https://www.find-tender.service.gov.uk/Notice/${encodeURIComponent(rel.id)}`
        : `https://www.find-tender.service.gov.uk/Search/Results`;
    const buyerParty = (rel.parties ?? []).find((p) =>
      p.roles?.includes("buyer"),
    );
    const buyerName = (rel.buyer?.name || buyerParty?.name || "").trim();
    if (buyerName.length < 2) continue;

    const contactParty = (rel.parties ?? []).find((p) =>
      Boolean(p.contactPoint?.email),
    );
    const rawEmail = contactParty?.contactPoint?.email?.trim().toLowerCase();
    const isHelpdeskEmail =
      !rawEmail ||
      /^(?:no-?reply|donotreply|support|helpdesk)@/i.test(rawEmail) ||
      /(?:multiquote\.com|in-tend\.co\.uk|bravosolution|proactis\.com|delta-esourcing\.com|mytenders\.co\.uk|eu-supply\.com|atamis\.co\.uk)/i.test(
        rawEmail,
      );
    const email = isHelpdeskEmail ? undefined : rawEmail;
    const emailDomain = email?.split("@")[1];
    const isPortalOrFree = (u: string) =>
      /(?:find-tender\.service\.gov\.uk|publiccontractsscotland\.gov\.uk|contractsfinder\.service\.gov\.uk|sell2wales\.gov\.wales|etendersni\.gov\.uk|gmail\.com|outlook\.com|hotmail\.com|yahoo\.com)/i.test(
        u,
      );
    const rawSite =
      contactParty?.contactPoint?.url || buyerParty?.identifier?.uri || "";
    const preferredSite =
      rawSite && !isPortalOrFree(rawSite)
        ? rawSite
        : emailDomain && !isPortalOrFree(emailDomain)
          ? `https://${emailDomain}`
          : noticeUrl;
    const website = safeHttps(preferredSite, noticeUrl);

    const val = rel.tender?.value;
    const curr = val?.currency?.toUpperCase();
    const rate = curr === "USD" ? 1 : curr === "GBP" ? 1.2 : curr === "EUR" ? 1.05 : null;
    const usdAmount =
      rate !== null && typeof val?.amount === "number" && val.amount >= 0
        ? Math.round(val.amount * rate)
        : null;
    const budgetQuote =
      usdAmount !== null
        ? curr === "USD"
          ? `USD ${usdAmount}`
          : `${curr} ${val!.amount} (USD ${usdAmount})`
        : null;
    const requirements = (desc || title).slice(0, 10000);
    const excerpt = [title, budgetQuote, desc.slice(0, 600)]
      .filter(Boolean)
      .join(" — ")
      .slice(0, 4500);

    const parsed = OpportunityInput.safeParse({
      title: title.slice(0, 250),
      source_url: noticeUrl,
      requirements:
        requirements.length >= 20
          ? requirements
          : `${title} — Public tender requirements published on UK Find a Tender.`,
      company: {
        name: buyerName.slice(0, 200),
        website,
        industry: "Public Sector",
        country: "GB",
        timezone: "Europe/London",
      },
      estimated_value_usd: usdAmount,
      budget_evidence: budgetQuote,
      expires_at: rel.tender?.tenderPeriod?.endDate ?? null,
      contact: email
        ? {
            name: contactParty?.contactPoint?.name?.trim().slice(0, 200) || null,
            role: "Procurement Lead",
            email,
            source_url: noticeUrl,
            evidence: `Procurement Lead: ${email}`,
            lawful_basis: "business_interest" as const,
          }
        : null,
      evidence: [
        {
          url: noticeUrl,
          excerpt: excerpt.length >= 10 ? excerpt : `${title} (UK Find a Tender)`,
        },
      ],
    });
    if (parsed.success) out.push(parsed.data);
    if (out.length >= 25) break;
  }
  return out;
}

export async function discover(db: Store, sourceId: string, task?: Task) {
  const source = checked(
    await db.from("bd_sources").select().eq("id", sourceId).single(),
  );
  if (!source.enabled || !source.terms_verified_at)
    throw new PermanentError(
      "Source permission and terms have not been verified",
    );
  const url = publicUrl(source.url);
  const isBrave =
    url.hostname === "api.search.brave.com" &&
    url.pathname === "/res/v1/web/search";
  const isTavily =
    url.hostname === "api.tavily.com" && url.pathname === "/search";
  const isUkOcds =
    (url.hostname === "www.find-tender.service.gov.uk" &&
      url.pathname === "/api/1.0/ocdsReleasePackages") ||
    (url.hostname === "www.contractsfinder.service.gov.uk" &&
      url.pathname === "/Published/Notices/OCDS/Search");
  const isGoogleMaps =
    url.hostname === "places.googleapis.com" &&
    url.pathname === "/v1/places:searchText";
  const isOpenStreetMap =
    url.hostname === "overpass-api.de" && url.pathname === "/api/interpreter";
  let feed: { opportunities: DiscoveredOpportunity[] };
  if (isUkOcds) {
    feed = { opportunities: await fetchUkFindATender(url) };
  } else if (isOpenStreetMap) {
    feed = { opportunities: await fetchOpenStreetMap(url) };
  } else if (isGoogleMaps) {
    feed = { opportunities: await fetchGoogleMapsPlaces(db, source.id, url) };
  } else if (isBrave || isTavily) {
    let results: Array<{
      title: string;
      url: string;
      description: string;
      extra_snippets?: string[];
    }>;
    if (isBrave) {
      if (!process.env.BRAVE_SEARCH_API_KEY || !task)
        throw new DeferredError(
          "Brave Search credentials are required for this approved search source",
          3600000,
        );
      const raw = SearchResults.parse(
        await fetchPermittedJson(source.url, 1000000, {
          "X-Subscription-Token": process.env.BRAVE_SEARCH_API_KEY,
        }),
      );
      results = raw.web?.results ?? [];
    } else {
      if (!process.env.TAVILY_API_KEY || !task)
        throw new DeferredError(
          "Tavily Search credentials are required for this approved search source",
          3600000,
        );
      const query = url.searchParams.get("q")?.trim();
      if (!query)
        throw new PermanentError("Tavily source URL requires a ?q= query");
      const maxResults = Math.min(
        20,
        Math.max(1, Number(url.searchParams.get("max_results") || 10)),
      );
      const timeRange = url.searchParams.get("time_range") || "month";
      const includeDomains = (url.searchParams.get("include_domains") || "")
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);
      const excludeDomains = (url.searchParams.get("exclude_domains") || "")
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          max_results: maxResults,
          search_depth: "basic",
          time_range: timeRange,
          ...(includeDomains.length ? { include_domains: includeDomains } : {}),
          ...(excludeDomains.length ? { exclude_domains: excludeDomains } : {}),
        }),
        signal: AbortSignal.timeout(20000),
        redirect: "error",
      });
      if (!response.ok)
        throw new Error(`Tavily search returned HTTP ${response.status}`);
      const raw = TavilyResults.parse(await response.json());
      results = raw.results.map((r) => ({
        title: r.title,
        url: r.url,
        description: r.content,
      }));
    }
    const boundedResults = results.slice(0, 8).map((r) => ({
      title: r.title.slice(0, 200),
      url: r.url,
      description: r.description.slice(0, 800),
      ...(r.extra_snippets?.length
        ? {
            extra_snippets: r.extra_snippets
              .slice(0, 2)
              .map((s) => s.slice(0, 400)),
          }
        : {}),
    }));
    feed = await completeJson(
      db,
      task.id,
      "research",
      "Extract only genuine currently open software project opportunities from the supplied search results. Return opportunities: [] when none are sufficiently evidenced. Never invent contacts, deadlines, company facts or budgets. Unknown fields must be null. source_url and evidence URLs must be supplied result URLs; evidence excerpts and contact evidence must be exact excerpts. A budget requires an exact budget_evidence quote. Do not treat generic service advertisements, jobs for permanent employees, closed listings or spam as contract opportunities.",
      { results: boundedResults, services: (await settings(db)).services },
      z.object({ opportunities: z.array(OpportunityInput).max(10) }),
    );
    const corpus = boundedResults
      .map(
        (r) =>
          `${r.title}\n${r.description}\n${(r.extra_snippets ?? []).join("\n")}`,
      )
      .join("\n");
    const urls = new Set(boundedResults.map((r) => r.url));
    feed.opportunities = feed.opportunities.filter(
      (o) =>
        urls.has(o.source_url) &&
        o.evidence.every(
          (e) => urls.has(e.url) && corpus.includes(e.excerpt),
        ) &&
        (!o.contact ||
          (urls.has(o.contact.source_url) &&
            corpus.includes(o.contact.evidence))),
    );
  } else
    feed = z
      .object({ opportunities: z.array(OpportunityInput).max(100) })
      .parse(await fetchPermittedJson(source.url));
  let count = 0;
  for (const item of feed.opportunities) {
    try {
      if (await ingestOpportunity(db, item, source.id)) count++;
    } catch (error) {
      if (
        error instanceof PermanentError &&
        error.message === "Contact is already associated with a different company"
      )
        continue;
      throw error;
    }
  }
  checked(
    await db
      .from("bd_sources")
      .update({ last_polled_at: new Date().toISOString(), last_error: null })
      .eq("id", source.id),
  );
  return { processed: count };
}
export async function leadContext(db: Store, id: string) {
  const lead = checked(
    await db.from("bd_opportunities").select().eq("id", id).single(),
  );
  const company = checked(
    await db.from("bd_companies").select().eq("id", lead.company_id).single(),
  );
  const contact = lead.contact_id
    ? checked(
        await db
          .from("bd_contacts")
          .select()
          .eq("id", lead.contact_id)
          .single(),
      )
    : null;
  const research = checked(
    await db
      .from("bd_research")
      .select()
      .eq("opportunity_id", id)
      .order("researched_at", { ascending: false })
      .limit(1),
  );
  return { lead, company, contact, research: research?.[0] ?? null };
}
export function qualifyLead(
  lead: Opportunity,
  company: Company,
  contact: Contact | null,
  cfg: import("./config").Settings,
) {
  const relevant =
    /\b(software|backend|full[- ]?stack|api|web (?:app(?:lication)?|development|portal)|mobile (?:app(?:lication)?|development)|business (?:process )?automation|workflow automation|ai (?:integration|automation|solution|platform|agent)|artificial intelligence|machine learning|data (?:platform|engineering|pipeline|migration)|cloud[- ]?(?:infrastructure|migration|architecture|hosted|platform)|devops|saas|digital platform|booking system|management system|system integration|(?:application|software|platform) (?:development|moderni[sz]ation|transition|implementation))\b/i.test(
      `${lead.title} ${lead.requirements}`,
    );
  const accessibleBuyer = Boolean(
    contact?.role &&
    /\b(chief|ceo|cto|cio|coo|cfo|vp|vice president|head|director|founder|co-founder|owner|partner|procurement|purchasing|(?:engineering|product|project|program|it|technology|technical) (?:manager|lead))\b/i.test(contact.role),
  );
  const breakdown = {
    relevance: relevant ? 30 : 0,
    budget:
      lead.estimated_value_usd !== null &&
      lead.estimated_value_usd >= cfg.minimum_deal_usd
        ? 25
        : 0,
    credibility:
      company.website && Array.isArray(lead.evidence) && lead.evidence.length
        ? 15
        : 0,
    accessibility: accessibleBuyer ? 15 : 0,
    urgency:
      lead.expires_at && Date.parse(lead.expires_at) > Date.now() ? 5 : 0,
    technical_fit: relevant ? 10 : 0,
  };
  const score = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const expired = Boolean(
    lead.expires_at && Date.parse(lead.expires_at) <= Date.now(),
  );
  const targetCountry =
    cfg.target_countries.includes("GLOBAL") ||
    cfg.target_countries.some((c) => c.toUpperCase() === company.country);
  const targetIndustry =
    !cfg.target_industries.length ||
    Boolean(
      company.industry &&
      cfg.target_industries.some((i) =>
        company.industry!.toLowerCase().includes(i.toLowerCase()),
      ),
    );
  const qualified =
    relevant &&
    !expired &&
    targetCountry &&
    targetIndustry &&
    breakdown.budget > 0 &&
    accessibleBuyer &&
    score >= cfg.qualification_threshold;
  return {
    score,
    breakdown,
    qualified,
    reason: expired
      ? "Opportunity expired"
      : !targetCountry || !targetIndustry
        ? "Company is outside configured targeting"
        : !relevant
          ? "Requirements do not match software services"
          : !breakdown.budget
            ? "Verified budget below minimum or unknown"
            : !accessibleBuyer
              ? "Verified decision-maker or buying-influencer role required"
              : qualified
                ? "Evidence meets configured qualification requirements"
                : "Score below threshold",
  };
}
export async function researchLead(db: Store, task: Task, id: string) {
  const context = await leadContext(db, id);
  const cfg = await settings(db);
  const precheck = qualifyLead(
    context.lead,
    context.company,
    context.contact,
    cfg,
  );
  if (!precheck.qualified) {
    checked(
      await db
        .from("bd_opportunities")
        .update({
          status: "disqualified",
          score: precheck.score,
          score_breakdown: precheck.breakdown,
          qualification_reason: precheck.reason,
        })
        .eq("id", id),
    );
    return { skipped_ai: true, qualified: false, reason: precheck.reason };
  }
  checked(
    await db
      .from("bd_opportunities")
      .update({ status: "researching" })
      .eq("id", id),
  );
  // Research first: if company.description is empty and we have a real business website,
  // inspect its public homepage so outreach reflects what the company actually does.
  if (
    !context.company.description &&
    context.company.website &&
    !/(?:openstreetmap\.org|maps\.google\.com|find-tender\.service\.gov\.uk|contractsfinder\.service\.gov\.uk|example\.com)/i.test(
      context.company.website,
    )
  ) {
    try {
      const siteAudit = await auditPublicSite(context.company.website);
      if (siteAudit.summary) {
        context.company.description = siteAudit.summary;
        await db
          .from("bd_companies")
          .update({ description: siteAudit.summary })
          .eq("id", context.company.id);
      }
    } catch {
      // Best-effort enrichment; keep going with existing evidence.
    }
  }
  const schema = z.object({
    summary: z.string().max(3000),
    challenges: z.array(z.string().max(500)).max(10),
    requirements: z.array(z.string().max(500)).max(10),
    unknowns: z.array(z.string().max(500)).max(10),
    recommended_service: z.string().max(200),
    source_urls: z.array(z.string().url()).min(1).max(20),
  });
  const report = await completeJson(
    db,
    task.id,
    "research",
    "Synthesize an executive company research report grounded in the supplied company overview, website, industry, and opportunity evidence. Summarize what the company actually does, identify 1 to 3 concrete operational or workflow challenges plausible for their business and industry (such as manual administrative work, fragmented internal workflows, reporting bottlenecks, or custom digital platform needs), and explain how DeleDev's matching service can create measurable operational value. Report unknowns explicitly. Never fabricate past clients, budgets, or contacts. Choose a relevant service from configured DeleDev services. Every source_url must be a supplied source URL.",
    { ...context, services: cfg.services },
    schema,
  );
  const allowed = new Set([
    context.lead.source_url,
    context.company.website,
    ...(Array.isArray(context.lead.evidence)
      ? context.lead.evidence.flatMap((e) =>
          typeof e === "object" && e && "url" in e ? [String(e.url)] : [],
        )
      : []),
  ]);
  const validSources = report.source_urls.filter((u) => allowed.has(u));
  if (!validSources.length)
    throw new Error("Research output cited an unprovided source");
  report.source_urls = validSources;
  const matchedService = cfg.services.find(
    (s) => s.toLowerCase() === report.recommended_service.trim().toLowerCase(),
  );
  if (!matchedService)
    throw new Error("Research recommended an unconfigured service");
  report.recommended_service = matchedService;
  checked(
    await db
      .from("bd_research")
      .insert({ opportunity_id: id, report, sources: [...allowed] }),
  );
  await enqueue(db, "qualify", { opportunity_id: id }, `qualify:${id}`);
  return { researched: id };
}
export async function qualify(db: Store, id: string) {
  const context = await leadContext(db, id);
  const result = qualifyLead(
    context.lead,
    context.company,
    context.contact,
    await settings(db),
  );
  checked(
    await db
      .from("bd_opportunities")
      .update({
        score: result.score,
        score_breakdown: result.breakdown,
        qualified_at: result.qualified ? new Date().toISOString() : null,
        status: result.qualified ? "ready_for_outreach" : "disqualified",
        qualification_reason: result.reason,
      })
      .eq("id", id),
  );
  if (result.qualified)
    await enqueue(db, "outreach", { opportunity_id: id }, `outreach:${id}`);
  return result;
}
