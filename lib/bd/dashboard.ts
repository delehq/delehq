import type { Store } from "./store";
import { checked, serviceStore, settings } from "./store";
import { salesFunnelMetrics } from "./funnel";

export async function dashboardData(
  readDb: Store,
  query: {
    view?: string;
    search?: string;
    status?: string;
    id?: string;
    page?: number;
  } = {},
) {
  const service = serviceStore();
  const cfg = await settings(readDb);
  const metrics = checked(await service.rpc("bd_metrics", {}));
  // Page only the minimal fields required for unique-prospect conversion counts.
  // Recipient/sender values never leave the server as part of these metrics.
  async function funnelLeads() {
    const rows = [];
    for (let offset = 0;; offset += 1000) {
      const batch = checked(await service.from("bd_opportunities")
        .select("contact_id,qualified_at,status,source_url,estimated_value_usd").order("id")
        .range(offset, offset + 999));
      rows.push(...batch);
      if (batch.length < 1000) break;
    }
    return rows;
  }
  async function funnelMessages() {
    const rows = [];
    for (let offset = 0;; offset += 1000) {
      const batch = checked(await service.from("bd_messages")
        .select("sender,recipient,status,direction,kind,sent_at").order("id")
        .range(offset, offset + 999));
      rows.push(...batch);
      if (batch.length < 1000) break;
    }
    return rows;
  }
  const [prospects, allMessages] = await Promise.all([funnelLeads(), funnelMessages()]);
  const funnel = salesFunnelMetrics(prospects, allMessages);
  const page = Math.max(1, Math.min(100000, query.page || 1));
  let leads = readDb
    .from("bd_opportunities")
    .select("*", { count: "exact" })
    .order("discovered_at", { ascending: false })
    .range((page - 1) * 30, page * 30 - 1);
  if (query.status && query.status !== "all")
    leads = leads.eq("status", query.status as import("./types").LeadStatus);
  if (query.search) {
    const term = query.search.replace(/[^\p{L}\p{N} @.-]/gu, "");
    const matched = checked(
      await readDb
        .from("bd_companies")
        .select("id")
        .ilike("name", `%${term}%`)
        .limit(100),
    );
    leads = leads.or(
      `title.ilike.%${term}%${matched.length ? `,company_id.in.(${matched.map((c) => c.id).join(",")})` : ""}`,
    );
  }
  const results = await Promise.all([
    leads,
    readDb
      .from("bd_companies")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    readDb
      .from("bd_conversations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    readDb
      .from("bd_tasks")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(80),
    readDb
      .from("bd_meetings")
      .select("*")
      .order("starts_at", { ascending: false })
      .limit(100),
    readDb.from("bd_agents").select("*"),
    readDb.from("bd_providers").select("*"),
    readDb.from("bd_sources").select("*"),
    readDb.from("bd_workers").select("*"),
    readDb
      .from("bd_notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);
  const leadRows = checked(results[0]),
    companies = checked(results[1]),
    conversations = checked(results[2]),
    tasks = checked(results[3]),
    meetings = checked(results[4]),
    agents = checked(results[5]),
    providers = checked(results[6]),
    sources = checked(results[7]),
    workers = checked(results[8]),
    notifications = checked(results[9]);
  const selected = query.id;
  const messages = selected
    ? checked(
        await readDb
          .from("bd_messages")
          .select("*")
          .eq("conversation_id", selected)
          .order("created_at")
          .limit(200),
      )
    : [];
  const contactIds = [
    ...new Set([
      ...leadRows.flatMap((l) => (l.contact_id ? [l.contact_id] : [])),
      ...conversations
        .filter((c) => c.id === selected)
        .map((c) => c.contact_id),
    ]),
  ];
  const contacts = contactIds.length
    ? checked(await readDb.from("bd_contacts").select("*").in("id", contactIds))
    : [];
  return {
    settings: cfg,
    metrics: { ...(metrics as Record<string, number>), ...funnel } as Record<string, number>,
    leads: leadRows,
    leadCount: results[0].count ?? 0,
    companies,
    conversations,
    tasks,
    meetings,
    agents,
    providers,
    sources,
    workers,
    notifications,
    messages,
    messagesForConversation: selected || null,
    contacts,
    page,
    workerHealthy: workers.some(
      (w) =>
        w.id !== "retention-maintenance" &&
        Date.parse(w.heartbeat_at) >
          Date.now() - (w.id === "scheduled-http" ? 600000 : 120000),
    ),
    activation: {
      productionEnabled: process.env.BD_PRODUCTION_ENABLED === "true",
      email: process.env.BD_EMAIL_PROVIDER || "gmail",
      apolloConfigured: process.env.BD_APOLLO_ENABLED === "true" && Boolean(process.env.APOLLO_API_KEY),
      hunterConfigured: process.env.BD_HUNTER_ENABLED === "true" && Boolean(process.env.HUNTER_API_KEY),
      inboxConfigured: Boolean(process.env.BD_GOOGLE_REFRESH_TOKEN),
      calendarConfigured: Boolean(
        process.env.BD_GOOGLE_REFRESH_TOKEN && process.env.BD_CALENDAR_ID,
      ),
    },
  };
}
