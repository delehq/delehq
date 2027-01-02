"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Inbox,
  Pause,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  Square,
  Users,
} from "lucide-react";
import type { dashboardData } from "@/lib/bd/dashboard";
import type { Settings } from "@/lib/bd/config";
import type { Provider } from "@/lib/bd/types";

export type BdSnapshot = Awaited<ReturnType<typeof dashboardData>>;
const sections = [
  "Overview",
  "Lead pipeline",
  "Conversations",
  "Agent activity",
  "Meetings",
  "Settings",
] as const;
type Section = (typeof sections)[number];
const statuses = [
  "new",
  "researching",
  "qualified",
  "disqualified",
  "ready_for_outreach",
  "contacted",
  "responded",
  "negotiating",
  "meeting_requested",
  "meeting_booked",
  "closed",
  "lost",
  "unsubscribed",
];
const label = (value: string) => value.replaceAll("_", " ");
const money = (value: number | null | undefined) =>
  value === null || value === undefined
    ? "Unknown"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      }).format(value);
const date = (value: string | null | undefined) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Africa/Lagos",
      }).format(new Date(value))
    : "—";
function badgeTone(value: string) {
  if (
    [
      "confirmed",
      "meeting_booked",
      "closed",
      "succeeded",
      "delivered",
      "qualified",
      "ready_for_outreach",
    ].includes(value)
  )
    return "bd-good";
  if (
    [
      "responded",
      "negotiating",
      "meeting_requested",
      "proposed",
      "positive",
    ].includes(value)
  )
    return "bd-accent";
  if (
    [
      "contacted",
      "sent",
      "running",
      "researching",
      "sending",
      "new",
      "received",
    ].includes(value)
  )
    return "bd-info";
  if (
    ["pending", "retry", "paused", "draft", "simulated", "scheduled"].includes(
      value,
    )
  )
    return "bd-warn";
  if (["disqualified", "lost", "cancelled"].includes(value)) return "bd-muted";
  if (
    [
      "dead",
      "unknown",
      "bounced",
      "unsubscribed",
      "emergency_stop",
      "failed",
      "agent_failure",
    ].includes(value)
  )
    return "bd-bad";
  return "";
}
function Badge({ value }: { value: string }) {
  return <span className={`bd-badge ${badgeTone(value)}`}>{label(value)}</span>;
}
function Empty({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bd-empty">
      <Inbox size={28} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}

export function BusinessDevelopment({
  role,
  initialData,
}: {
  role: string;
  initialData?: BdSnapshot;
}) {
  const [view, setView] = useState<Section>("Overview"),
    [data, setData] = useState<BdSnapshot | null>(initialData ?? null);
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState("all"),
    [selected, setSelected] = useState(""),
    [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const loadSequence = useRef(0),
    selectedThread = useRef("");
  const canEdit = role !== "viewer",
    owner = role === "owner";
  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      const sequence = ++loadSequence.current;
      const params = new URLSearchParams({
        search: query,
        status,
        page: String(page),
      });
      if (selected) params.set("id", selected);
      try {
        const response = await fetch(`/api/bd?${params}`, {
          cache: "no-store",
          signal,
        });
        const payload = await response.json();
        if (
          sequence !== loadSequence.current ||
          selected !== selectedThread.current
        )
          return;
        if (!response.ok)
          throw new Error(payload.error || "Workspace could not be loaded");
        setData(payload);
        setError("");
      } catch (e) {
        if (
          sequence !== loadSequence.current ||
          selected !== selectedThread.current
        )
          return;
        if (!(e instanceof DOMException && e.name === "AbortError"))
          setError(
            e instanceof Error ? e.message : "Workspace could not be loaded",
          );
      }
    },
    [query, status, selected, page],
  );
  useEffect(() => {
    const controller = new AbortController();
    const initial = setTimeout(() => void refresh(controller.signal), 0);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible")
        void refresh(controller.signal);
    }, 15000);
    return () => {
      controller.abort();
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [refresh, initialData]);
  async function command(payload: unknown) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/bd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        const issues = result.issues
          ? result.issues
              .map(
                (i: { path: string; message: string }) =>
                  `${i.path}: ${i.message}`,
              )
              .join("; ")
          : "";
        throw new Error(`${result.error}${issues ? `: ${issues}` : ""}`);
      }
      setNotice(
        "spf" in result
          ? `Domain checks — SPF: ${result.spf ? "found" : "missing"}; DKIM: ${result.dkim ? "found" : "missing"}; DMARC: ${result.dmarc ? "found" : "missing"}. ${result.note}`
          : "Changes saved.",
      );
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  const metrics = (data?.metrics ?? {}) as Record<string, number>;
  const cfg = data?.settings;
  const company = (id: string) => data?.companies.find((c) => c.id === id);
  const lead = (id: string) => data?.leads.find((l) => l.id === id);
  const conversation = data?.conversations.find((c) => c.id === selected);
  const fieldDisabled = busy || !canEdit;
  return (
    <div className="bd" aria-busy={busy}>
      <header className="bd-header">
        <div>
          <h1>Business Development</h1>
          <p>DeleDev’s opportunity pipeline and autonomous operations.</p>
        </div>
        <div className="bd-actions">
          <button
            className="bd-button bd-icon-button"
            type="button"
            aria-label="Refresh workspace"
            onClick={() => void refresh()}
            disabled={busy}
          >
            <RefreshCw size={16} />
          </button>
          <button
            className="bd-button"
            type="button"
            disabled={fieldDisabled || !data}
            onClick={() =>
              void command({ action: "pause", paused: !cfg?.paused })
            }
          >
            {cfg?.paused ? <Play size={15} /> : <Pause size={15} />}{" "}
            {cfg?.paused ? "Resume agents" : "Pause agents"}
          </button>
          <button
            className="bd-button bd-stop"
            type="button"
            disabled={fieldDisabled || !data}
            onClick={() => void command({ action: "emergency_stop" })}
          >
            <Square size={14} /> Emergency stop
          </button>
        </div>
      </header>
      {error && (
        <div className="bd-alert bd-alert-error" role="alert">
          <ShieldAlert size={18} />
          <div>
            {error}
            <button className="bd-text-button" onClick={() => void refresh()}>
              Retry loading
            </button>
          </div>
        </div>
      )}
      {notice && (
        <p className="bd-alert bd-alert-good" role="status">
          <CheckCircle2 size={18} />
          {notice}
        </p>
      )}
      {data && (
        <div
          className={`bd-mode ${cfg?.emergency_stop ? "bd-mode-stopped" : ""}`}
        >
          <span className="bd-status-dot" />
          <strong>
            {cfg?.emergency_stop
              ? "Emergency stop active"
              : cfg?.paused
                ? "Agents paused"
                : cfg?.mode === "simulation"
                  ? "Simulation running"
                  : !data.activation.productionEnabled
                    ? "Production held"
                    : "Production running"}
          </strong>
          <span>
            {cfg?.mode === "simulation"
              ? "Drafts stay in this workspace. No prospect email or calendar invitation is sent."
              : data.activation.productionEnabled
                ? "Production sending is enabled; each action still passes sending and consent controls."
                : "Deployment activation is off. Production communication is held."}
          </span>
        </div>
      )}
      <nav className="bd-tabs" aria-label="Business Development sections">
        {sections.map((section) => (
          <button
            type="button"
            key={section}
            onClick={() => {
              setView(section);
              setNotice("");
            }}
            aria-current={view === section ? "page" : undefined}
          >
            {section}
          </button>
        ))}
      </nav>
      {!data && !error && (
        <div className="bd-empty" role="status">
          <RefreshCw size={22} />
          <p>Loading the private workspace…</p>
        </div>
      )}
      {data && view === "Overview" && (
        <div className="bd-overview">
          <div className="bd-week">
            <CalendarDays size={28} />
            <div>
              <h2>
                {metrics.meetings_this_week ?? 0} of{" "}
                {cfg?.weekly_meeting_target ?? 1} qualified meetings this week
              </h2>
              <p>
                Confirmed calendar attendance and a qualified opportunity are
                required. Week starts Monday, Africa/Lagos.
              </p>
            </div>
            <button
              type="button"
              className="bd-text-button"
              onClick={() => setView("Meetings")}
            >
              View meetings <ArrowUpRight size={15} />
            </button>
          </div>
          <dl className="bd-metrics">
            {[
              ["Opportunities", metrics.opportunities],
              ["Unique qualified prospects", metrics.qualified_prospects],
              ["First contacts attempted", metrics.initial_sent],
              ["First contacts delivered", metrics.initial_delivered],
              ["First contacts bounced", metrics.initial_bounced],
              ["Unique prospects replied", metrics.replying_prospects],
              ["Active conversations", metrics.active_conversations],
              ["Replies received", metrics.replies],
              ["Meetings requested", metrics.meeting_requests],
              ["Confirmed meetings", metrics.confirmed_meetings],
              ["Opportunities won", metrics.won],
              ["Evidence-qualified pipeline value", money(metrics.qualified_pipeline_usd)],
              [
                "First-contact delivery rate",
                metrics.initial_sent
                  ? `${Math.round((metrics.initial_delivered / metrics.initial_sent) * 100)}%`
                  : "—",
              ],
              [
                "First-contact bounce rate",
                metrics.initial_sent
                  ? `${Math.round(metrics.initial_bounce_rate * 100)}%`
                  : "—",
              ],
              ["AI estimated cost", money(metrics.ai_cost_usd)],
            ].map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value ?? 0}</dd>
              </div>
            ))}
          </dl>
          <div className="bd-columns">
            <section className="bd-panel">
              <div className="bd-section-heading">
                <h2>Needs your attention</h2>
                <span>
                  {data.notifications.filter((n) => !n.read_at).length} unread
                </span>
              </div>
              {data.notifications.filter((n) => !n.read_at).length ? (
                data.notifications
                  .filter((n) => !n.read_at)
                  .map((n) => (
                    <article className="bd-notification" key={n.id}>
                      <div>
                        <Badge value={n.category} />
                        <h3>{n.title}</h3>
                        <p>{n.detail}</p>
                        <small>{date(n.created_at)}</small>
                      </div>
                      <button
                        className="bd-text-button"
                        disabled={fieldDisabled}
                        onClick={() =>
                          void command({
                            action: "read_notification",
                            id: n.id,
                          })
                        }
                      >
                        Mark read
                      </button>
                    </article>
                  ))
              ) : (
                <Empty title="No handoffs waiting">
                  Meeting requests, pricing questions and serious failures will
                  appear here.
                </Empty>
              )}
            </section>
            <section className="bd-panel">
              <h2>Operating health</h2>
              <dl className="bd-facts">
                <dt>Worker</dt>
                <dd>
                  {data.workerHealthy
                    ? "Heartbeat received"
                    : "No recent heartbeat"}
                </dd>
                <dt>Sending ceiling / 24h</dt>
                <dd>
                  {Math.min(cfg!.daily_email_limit, cfg!.warmup_daily_limit)}{" "}
                  emails
                </dd>
                <dt>Minimum project value</dt>
                <dd>{money(cfg!.minimum_deal_usd)}</dd>
                <dt>AI reserved this month</dt>
                <dd>
                  {money(metrics.ai_reserved_usd)} /{" "}
                  {money(cfg!.monthly_ai_budget_usd)}
                </dd>
                <dt>Tokens recorded</dt>
                <dd>{metrics.ai_tokens ?? 0}</dd>
                <dt>Inbox</dt>
                <dd>
                  {data.activation.inboxConfigured
                    ? "OAuth configured"
                    : "Awaiting OAuth"}
                </dd>
                <dt>Apollo role research</dt>
                <dd>{data.activation.apolloConfigured ? "Enabled" : "Awaiting API key / activation"}</dd>
                <dt>Hunter mailbox verification</dt>
                <dd>{data.activation.hunterConfigured ? "Enabled" : "Awaiting API key / activation"}</dd>
                <dt>Calendar</dt>
                <dd>
                  {data.activation.calendarConfigured
                    ? "Configured"
                    : "Awaiting configuration"}
                </dd>
              </dl>
              <p className="bd-muted">
                Heartbeat reports process activity, not a guarantee that every
                integration is healthy.
              </p>
              <h3 className="bd-subheading">Conversion</h3>
              <dl className="bd-facts">
                <dt>Qualification rate</dt>
                <dd>
                  {metrics.opportunities
                    ? `${Math.round((metrics.qualified / metrics.opportunities) * 100)}%`
                    : "—"}
                </dd>
                <dt>First-contact reply rate</dt>
                <dd>
                  {metrics.initial_delivered
                    ? `${Math.round((metrics.replying_prospects / metrics.initial_delivered) * 100)}%`
                    : "—"}
                </dd>
                <dt>Positive conversations</dt>
                <dd>{metrics.positive_conversations ?? 0}</dd>
                <dt>Follow-up conversations replied</dt>
                <dd>{metrics.followup_replies ?? 0}</dd>
                <dt>Estimated AI cost / meeting</dt>
                <dd>
                  {metrics.confirmed_meetings
                    ? money(metrics.ai_cost_usd / metrics.confirmed_meetings)
                    : "—"}
                </dd>
              </dl>
            </section>
          </div>
        </div>
      )}
      {data && view === "Lead pipeline" && (
        <section className="bd-panel">
          <div className="bd-section-heading">
            <div>
              <h2>Lead pipeline</h2>
              <p>
                {data.leadCount} matching opportunities. Sources and unknown
                values stay visible.
              </p>
            </div>
            <button
              className="bd-button bd-primary"
              disabled={fieldDisabled}
              onClick={() => void command({ action: "discover" })}
            >
              <Search size={15} /> Discover now
            </button>
          </div>
          <form
            className="bd-filters"
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search);
              setPage(1);
            }}
          >
            <label>
              <span>Company or opportunity</span>
              <input
                placeholder="Search companies or opportunity titles"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label>
              <span>Status</span>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All statuses</option>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {label(s)}
                  </option>
                ))}
              </select>
            </label>
            <button className="bd-button" type="submit">
              Search
            </button>
          </form>
          {data.leads.length ? (
            <>
              <div className="bd-table-scroll">
                <table>
                  <caption className="bd-sr-only">
                    Discovered opportunities, qualification and next action
                  </caption>
                  <thead>
                    <tr>
                      {[
                        "Company / opportunity",
                        "Value / score",
                        "Status",
                        "Last interaction",
                        "Next action",
                        "Source",
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.leads.map((l) => (
                      <tr key={l.id}>
                        <td>
                          <strong>
                            {company(l.company_id)?.name ?? "Company record"}
                          </strong>
                          <p>{l.title}</p>
                          <small>
                            {data.contacts.find((c) => c.id === l.contact_id)
                              ?.name ||
                              data.contacts.find((c) => c.id === l.contact_id)
                                ?.email ||
                              "Contact not verified"}
                          </small>
                          <small>
                            {l.qualification_reason ?? "Awaiting research"}
                          </small>
                        </td>
                        <td>
                          {money(l.estimated_value_usd)}
                          <small>
                            {l.score === null ? "Unscored" : `${l.score}/100`}
                          </small>
                        </td>
                        <td>
                          <Badge value={l.status} />
                        </td>
                        <td>{date(l.last_interaction_at)}</td>
                        <td>{date(l.next_action_at)}</td>
                        <td>
                          <a
                            href={l.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Original source <ArrowUpRight size={13} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bd-pagination">
                <button
                  className="bd-button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {Math.max(1, Math.ceil(data.leadCount / 30))}
                </span>
                <button
                  className="bd-button"
                  disabled={page * 30 >= data.leadCount}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </>
          ) : (
            <Empty
              title={
                query || status !== "all"
                  ? "No matching opportunities"
                  : "Your pipeline starts with a permitted source"
              }
            >
              {query || status !== "all"
                ? "Try another title or status filter."
                : "Add a source in Settings, then run discovery. Only genuine, sourced opportunities enter this pipeline."}
            </Empty>
          )}
        </section>
      )}
      {data && view === "Conversations" && (
        <div className="bd-inbox">
          <section className="bd-thread-list">
            <h2>Conversations</h2>
            <p className="bd-muted">Latest 100 conversations</p>
            {data.conversations.length ? (
              data.conversations.map((c) => (
                <button
                  className={
                    selected === c.id
                      ? "bd-thread bd-thread-selected"
                      : "bd-thread"
                  }
                  key={c.id}
                  onClick={() => {
                    selectedThread.current = c.id;
                    setSelected(c.id);
                  }}
                >
                  <strong>{c.subject}</strong>
                  <span>
                    {c.paused
                      ? "Human control"
                      : c.intent
                        ? label(c.intent)
                        : "Awaiting response"}
                  </span>
                  <small>
                    {date(
                      c.last_inbound_at || c.last_outbound_at || c.created_at,
                    )}
                  </small>
                </button>
              ))
            ) : (
              <Empty title="No conversations yet">
                Qualified leads appear here when outreach is prepared.
              </Empty>
            )}
          </section>
          <section className="bd-conversation">
            {conversation ? (
              <>
                <div className="bd-section-heading">
                  <div>
                    <h2>{conversation.subject}</h2>
                    <p>
                      {conversation.sentiment ?? "No sentiment recorded"} ·{" "}
                      {conversation.intent
                        ? label(conversation.intent)
                        : "No intent recorded"}
                    </p>
                  </div>
                  <button
                    className="bd-button"
                    disabled={fieldDisabled}
                    onClick={() =>
                      void command({
                        action: conversation.paused ? "resume" : "takeover",
                        conversation_id: conversation.id,
                      })
                    }
                  >
                    {conversation.paused ? (
                      <Play size={15} />
                    ) : (
                      <Users size={15} />
                    )}{" "}
                    {conversation.paused ? "Resume automation" : "Take over"}
                  </button>
                </div>
                {conversation.paused && (
                  <p className="bd-alert">
                    Human control · {conversation.handoff_reason}. Use your
                    connected inbox to reply; automation remains paused.
                  </p>
                )}
                {data.messages
                  .filter(
                    (m) =>
                      m.conversation_id === selected &&
                      data.messagesForConversation === selected,
                  )
                  .map((m) => (
                    <article
                      key={m.id}
                      className={`bd-message ${m.direction === "outbound" ? "bd-message-out" : ""}`}
                    >
                      <div className="bd-message-meta">
                        <strong>
                          {m.direction === "inbound"
                            ? m.sender
                            : cfg?.sender_identity || "John Ayodele Miracle (DeleDev)"}
                        </strong>
                        <Badge value={m.status} />
                        <time>{date(m.sent_at || m.created_at)}</time>
                      </div>
                      <p className="bd-message-subject">{m.subject}</p>
                      <div className="bd-message-body">{m.body}</div>
                    </article>
                  ))}
                {data.messagesForConversation !== selected && (
                  <div className="bd-empty" role="status">
                    Loading the selected conversation…
                  </div>
                )}
                {data.messagesForConversation === selected &&
                  data.messages.filter((m) => m.conversation_id === selected)
                    .length === 0 && (
                    <Empty title="This thread is empty">
                      Messages will appear after the next agent step.
                    </Empty>
                  )}
              </>
            ) : (
              <Empty title="Select a conversation">
                Read its full email history, inspect the assistant’s drafts, or
                take control.
              </Empty>
            )}
          </section>
        </div>
      )}
      {data && view === "Agent activity" && (
        <>
          <section className="bd-panel">
            <h2>Agent controls</h2>
            <div className="bd-agent-list">
              {data.agents.map((a) => (
                <div key={a.id}>
                  <Activity size={17} />
                  <div>
                    <strong>{a.label}</strong>
                    <small>{a.permissions.join(" · ")}</small>
                  </div>
                  <button
                    className="bd-button"
                    disabled={busy || !owner}
                    onClick={() =>
                      void command({
                        action: "agent",
                        id: a.id,
                        enabled: !a.enabled,
                      })
                    }
                  >
                    {a.enabled ? "Pause" : "Enable"}
                  </button>
                </div>
              ))}
            </div>
          </section>
          <section className="bd-panel">
            <div className="bd-section-heading">
              <h2>Execution queue</h2>
              <span>Latest 80 tasks · refreshes every 15s</span>
            </div>
            {data.tasks.length ? (
              <div className="bd-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Agent / task</th>
                      <th>State</th>
                      <th>Attempts</th>
                      <th>Scheduled</th>
                      <th>Result / recovery</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.tasks.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <strong>{label(t.kind)}</strong>
                          <small>{t.agent_id}</small>
                        </td>
                        <td>
                          <Badge value={t.status} />
                        </td>
                        <td>
                          {t.attempts}/{t.max_attempts}
                        </td>
                        <td>{date(t.run_after)}</td>
                        <td>
                          {t.last_error && <p>{t.last_error}</p>}
                          {["dead", "cancelled", "paused"].includes(t.status) &&
                            t.kind !== "send" && (
                              <button
                                className="bd-text-button"
                                disabled={fieldDisabled}
                                onClick={() =>
                                  void command({
                                    action: "retry",
                                    task_id: t.id,
                                  })
                                }
                              >
                                Retry task
                              </button>
                            )}
                          {["pending", "retry", "paused"].includes(
                            t.status,
                          ) && (
                            <button
                              className="bd-text-button"
                              disabled={fieldDisabled}
                              onClick={() =>
                                void command({
                                  action: "cancel",
                                  task_id: t.id,
                                })
                              }
                            >
                              Cancel task
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty title="The queue is clear">
                Discovery, research and communication tasks will be logged here
                with their recovery state.
              </Empty>
            )}
          </section>
        </>
      )}
      {data && view === "Meetings" && (
        <section className="bd-panel">
          <h2>Meeting Centre</h2>
          <p className="bd-muted">
            A proposed slot or invitation is not a confirmed meeting. Times
            below use Africa/Lagos; each record also retains its original
            timezone.
          </p>
          {data.meetings.length ? (
            data.meetings.map((m) => {
              const c = data.conversations.find(
                (c) => c.id === m.conversation_id,
              );
              const l = c ? lead(c.opportunity_id) : undefined;
              const briefing = m.briefing as Record<string, unknown>;
              return (
                <article className="bd-meeting" key={m.id}>
                  <div className="bd-section-heading">
                    <div>
                      <Badge value={m.status} />
                      <h3>
                        {l
                          ? company(l.company_id)?.name
                          : (c?.subject ?? "Discovery meeting")}
                      </h3>
                      <p>
                        {date(m.starts_at)} · {m.timezone} · {m.attendee_email}
                      </p>
                    </div>
                    {m.event_url && (
                      <a
                        className="bd-button"
                        href={m.event_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open calendar <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                  <p>
                    {m.attendee_accepted
                      ? "Attendee accepted"
                      : "Awaiting attendee acceptance"}
                  </p>
                  {Object.keys(briefing ?? {}).length > 0 && (
                    <details>
                      <summary>
                        Opportunity briefing and previous emails
                      </summary>
                      <div className="bd-briefing">
                        {Object.entries(briefing).map(([key, value]) => (
                          <section key={key}>
                            <h4>{label(key)}</h4>
                            {Array.isArray(value) ? (
                              <ul>
                                {value.map((v, i) => (
                                  <li key={i}>
                                    {typeof v === "string" ? (
                                      v
                                    ) : (
                                      <pre>{JSON.stringify(v, null, 2)}</pre>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            ) : typeof value === "object" && value ? (
                              <dl>
                                {Object.entries(value)
                                  .filter(
                                    ([, v]) =>
                                      typeof v !== "object" && v !== null,
                                  )
                                  .map(([k, v]) => (
                                    <div key={k}>
                                      <dt>{label(k)}</dt>
                                      <dd>{String(v)}</dd>
                                    </div>
                                  ))}
                              </dl>
                            ) : (
                              <p>{String(value ?? "Unknown")}</p>
                            )}
                          </section>
                        ))}
                      </div>
                    </details>
                  )}
                </article>
              );
            })
          ) : (
            <Empty title="No confirmed meetings yet">
              Qualified meeting requests trigger an owner notification. Calendar
              invitations count only after the attendee accepts.
            </Empty>
          )}
        </section>
      )}
      {data && cfg && view === "Settings" && (
        <div className="bd-settings">
          <section className="bd-panel">
            <h2>Agent settings</h2>
            <p className="bd-muted">
              Owner access is required. Provider secrets are configured on the
              server.
            </p>
            <SettingsForm
              cfg={cfg}
              disabled={busy || !owner}
              onSave={command}
            />
          </section>
          <div className="bd-settings-side">
            <section className="bd-panel">
              <h2>Discovery sources</h2>
              <p className="bd-muted">
                Permitted JSON feeds or Brave Search API queries. Review access
                terms, robots policy where applicable, source provenance and
                rate limits before enabling.
              </p>
              {data.sources.map((s) => (
                <div className="bd-source" key={s.id}>
                  <strong>{s.name}</strong>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    View feed <ArrowUpRight size={12} />
                  </a>
                  <small>Last discovery: {date(s.last_polled_at)}</small>
                  {s.last_error && <p>{s.last_error}</p>}
                  <button
                    className="bd-text-button"
                    disabled={busy || !owner}
                    onClick={() =>
                      void command({
                        action: "source_enabled",
                        id: s.id,
                        enabled: !s.enabled,
                      })
                    }
                  >
                    {s.enabled ? "Disable" : "Enable"} source
                  </button>
                </div>
              ))}
              <SourceForm disabled={busy || !owner} onSave={command} />
            </section>
            <section className="bd-panel">
              <h2>AI provider routes</h2>
              <p className="bd-muted">
                No route is enabled by default. Zero budget permits only
                verified zero-cost models. NVIDIA trial routes stay
                evaluation-only.
              </p>
              {data.providers.map((p) => (
                <div className="bd-source" key={p.id}>
                  <strong>
                    {p.id} · {p.model}
                  </strong>
                  <Badge value={p.enabled ? "enabled" : "paused"} />
                  <small>
                    {p.tasks.join(", ")} · {p.daily_request_limit} requests/day
                  </small>
                  {p.last_error && <p>{p.last_error}</p>}
                </div>
              ))}
              <ProviderForm
                disabled={busy || !owner}
                providers={data.providers}
                onSave={command}
              />
            </section>
            <section className="bd-panel">
              <h2>Domain checks</h2>
              <form
                className="bd-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void command({
                    action: "domain_check",
                    selector: new FormData(e.currentTarget).get("selector"),
                  });
                }}
              >
                <label>
                  DKIM selector
                  <input name="selector" placeholder="google" required />
                </label>
                <button className="bd-button" disabled={busy || !owner}>
                  Check SPF, DKIM and DMARC
                </button>
              </form>
              <p className="bd-muted">
                Use the selector supplied by your email provider. Confirm
                alignment separately before marking the sender ready.
              </p>
            </section>
          </div>
        </div>
      )}
      <footer className="bd-footer">
        DeleDev · Global discovery · Minimum project value{" "}
        {money(cfg?.minimum_deal_usd)} · Display timezone: Africa/Lagos
      </footer>
    </div>
  );
}
function SettingsForm({
  cfg,
  disabled,
  onSave,
}: {
  cfg: Settings;
  disabled: boolean;
  onSave: (p: unknown) => Promise<void>;
}) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const values: Record<string, unknown> = {};
    for (const key of [
      "minimum_deal_usd",
      "weekly_meeting_target",
      "qualification_threshold",
      "daily_email_limit",
      "warmup_daily_limit",
      "domain_daily_limit",
      "minimum_contact_gap_hours",
      "max_followups",
      "sending_start_hour",
      "sending_end_hour",
      "discovery_interval_minutes",
      "monthly_ai_budget_usd",
      "daily_ai_request_limit",
      "retention_days",
    ])
      values[key] = Number(f.get(key));
    for (const key of [
      "owner_timezone",
      "sender_identity",
      "postal_address",
      "mode",
      "template_initial",
      "template_reply",
      "template_followup",
    ])
      values[key] = String(f.get(key));
    for (const key of [
      "target_countries",
      "target_industries",
      "approved_countries",
    ])
      values[key] = String(f.get(key))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    values.services = String(f.get("services"))
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    values.followup_days = String(f.get("followup_days"))
      .split(",")
      .map(Number);
    for (const key of ["domain_ready", "provider_terms_verified"])
      values[key] = f.get(key) === "on";
    values.emergency_stop = cfg.emergency_stop;
    void onSave({
      action: "settings",
      settings: values,
      activation: f.get("activation") || undefined,
    });
  }
  return (
    <form className="bd-form" onSubmit={submit}>
      <fieldset disabled={disabled}>
        <legend className="bd-sr-only">Business Development settings</legend>
        <div className="bd-form-grid">
          <label>
            Operating mode
            <select name="mode" defaultValue={cfg.mode}>
              <option value="simulation">Simulation</option>
              <option value="production">Production</option>
            </select>
          </label>
          <label>
            Minimum project value (USD)
            <input
              type="number"
              name="minimum_deal_usd"
              min="0"
              defaultValue={cfg.minimum_deal_usd}
              required
            />
          </label>
          <label>
            Weekly meeting target
            <input
              type="number"
              name="weekly_meeting_target"
              min="1"
              max="100"
              defaultValue={cfg.weekly_meeting_target}
              required
            />
          </label>
          <label>
            Qualification threshold
            <input
              type="number"
              name="qualification_threshold"
              min="1"
              max="100"
              defaultValue={cfg.qualification_threshold}
              required
            />
          </label>
          <label>
            Daily email ceiling
            <input
              type="number"
              name="daily_email_limit"
              min="0"
              defaultValue={cfg.daily_email_limit}
              required
            />
          </label>
          <label>
            Current warm-up ceiling
            <input
              type="number"
              name="warmup_daily_limit"
              min="0"
              defaultValue={cfg.warmup_daily_limit}
              required
            />
          </label>
          <label>
            Per-domain daily ceiling
            <input
              type="number"
              name="domain_daily_limit"
              min="1"
              defaultValue={cfg.domain_daily_limit}
              required
            />
          </label>
          <label>
            Hours between emails
            <input
              type="number"
              name="minimum_contact_gap_hours"
              min="24"
              defaultValue={cfg.minimum_contact_gap_hours}
              required
            />
          </label>
          <label>
            Maximum follow-ups
            <input
              type="number"
              name="max_followups"
              min="0"
              max="5"
              defaultValue={cfg.max_followups}
              required
            />
          </label>
          <label>
            Sending starts (local hour)
            <input
              type="number"
              name="sending_start_hour"
              min="0"
              max="23"
              defaultValue={cfg.sending_start_hour}
              required
            />
          </label>
          <label>
            Sending ends (local hour)
            <input
              type="number"
              name="sending_end_hour"
              min="1"
              max="24"
              defaultValue={cfg.sending_end_hour}
              required
            />
          </label>
          <label>
            Discovery interval (minutes)
            <input
              type="number"
              name="discovery_interval_minutes"
              min="15"
              defaultValue={cfg.discovery_interval_minutes}
              required
            />
          </label>
          <label>
            AI monthly budget (USD)
            <input
              type="number"
              name="monthly_ai_budget_usd"
              step="0.01"
              min="0"
              defaultValue={cfg.monthly_ai_budget_usd}
              required
            />
          </label>
          <label>
            AI requests per day
            <input
              type="number"
              name="daily_ai_request_limit"
              min="0"
              defaultValue={cfg.daily_ai_request_limit}
              required
            />
          </label>
          <label>
            Retention review (days)
            <input
              type="number"
              name="retention_days"
              min="90"
              defaultValue={cfg.retention_days}
              required
            />
          </label>
        </div>
        <label>
          Follow-up intervals in days, comma-separated
          <input
            name="followup_days"
            defaultValue={cfg.followup_days.join(", ")}
          />
        </label>
        <label>
          Owner timezone
          <input
            name="owner_timezone"
            defaultValue={cfg.owner_timezone}
            required
          />
        </label>
        <label>
          Target countries (GLOBAL or country names/codes)
          <input
            name="target_countries"
            defaultValue={cfg.target_countries.join(", ")}
          />
        </label>
        <label>
          Target industries, comma-separated
          <input
            name="target_industries"
            defaultValue={cfg.target_industries.join(", ")}
          />
        </label>
        <label>
          Countries approved for outreach (ISO codes)
          <input
            name="approved_countries"
            placeholder="For example: NG, US"
            defaultValue={cfg.approved_countries.join(", ")}
          />
          <small>
            Add a country only after reviewing the applicable outreach policy.
          </small>
        </label>
        <label>
          Services, one per line
          <textarea
            name="services"
            rows={6}
            defaultValue={cfg.services.join("\n")}
          />
        </label>
        <label>
          Initial outreach template guidance
          <textarea
            name="template_initial"
            rows={3}
            defaultValue={cfg.template_initial}
          />
        </label>
        <label>
          Reply template guidance
          <textarea
            name="template_reply"
            rows={3}
            defaultValue={cfg.template_reply}
          />
        </label>
        <label>
          Follow-up template guidance
          <textarea
            name="template_followup"
            rows={3}
            defaultValue={cfg.template_followup}
          />
        </label>
        <label>
          Sender identity
          <input
            name="sender_identity"
            defaultValue={cfg.sender_identity}
            required
          />
        </label>
        <label>
          Business postal address
          <textarea
            name="postal_address"
            rows={2}
            defaultValue={cfg.postal_address}
          />
        </label>
        <label className="bd-check">
          <input
            name="domain_ready"
            type="checkbox"
            defaultChecked={cfg.domain_ready}
          />
          I verified domain ownership, SPF/DKIM alignment and DMARC.
        </label>
        <label className="bd-check">
          <input
            name="provider_terms_verified"
            type="checkbox"
            defaultChecked={cfg.provider_terms_verified}
          />
          I verified my email provider’s sending limits and terms.
        </label>
        <label className="bd-check">
          <input
            name="emergency_stop"
            type="checkbox"
            checked={cfg.emergency_stop}
            disabled
            readOnly
          />
          Emergency stop active
        </label>
        {cfg.emergency_stop && (
          <button
            type="button"
            className="bd-button"
            onClick={() => void onSave({ action: "clear_emergency_stop" })}
          >
            Clear emergency stop · keep agents paused
          </button>
        )}
        <label>
          To activate production, type ENABLE_PRODUCTION
          <input
            name="activation"
            autoComplete="off"
            placeholder="Required when switching to production"
          />
        </label>
        <button className="bd-button bd-primary" type="submit">
          Save settings
        </button>
      </fieldset>
    </form>
  );
}
function SourceForm({
  disabled,
  onSave,
}: {
  disabled: boolean;
  onSave: (p: unknown) => Promise<void>;
}) {
  return (
    <form
      className="bd-form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void onSave({
          action: "source",
          name: f.get("name"),
          url: f.get("url"),
          interval_minutes: Number(f.get("interval")),
          terms_verified: f.get("terms") === "on",
        });
      }}
    >
      <fieldset disabled={disabled}>
        <legend className="bd-subheading">Add a permitted source</legend>
        <label>
          Source name
          <input name="name" required minLength={3} />
        </label>
        <label>
          JSON feed URL
          <input name="url" type="url" placeholder="https://…" required />
        </label>
        <label>
          Poll interval (minutes)
          <input
            name="interval"
            type="number"
            min="15"
            defaultValue="360"
            required
          />
        </label>
        <label className="bd-check">
          <input type="checkbox" name="terms" required />I verified access
          permission, source terms and rate limits.
        </label>
        <button className="bd-button">Add source</button>
      </fieldset>
    </form>
  );
}
function ProviderForm({
  disabled,
  providers,
  onSave,
}: {
  disabled: boolean;
  providers: Provider[];
  onSave: (p: unknown) => Promise<void>;
}) {
  const [id, setId] = useState("groq");
  const provider = providers.find((p) => p.id === id);
  return (
    <form
      className="bd-form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void onSave({
          action: "provider",
          id,
          enabled: f.get("enabled") === "on",
          model: f.get("model"),
          tasks: String(f.get("tasks"))
            .split(",")
            .map((v) => v.trim()),
          priority: Number(f.get("priority")),
          daily_request_limit: Number(f.get("limit")),
          monthly_budget_usd: Number(f.get("budget")),
          input_usd_per_million: Number(f.get("input")),
          output_usd_per_million: Number(f.get("output")),
          max_output_tokens: Number(f.get("tokens")),
          terms_verified: f.get("terms") === "on",
          production_allowed: f.get("production") === "on",
        });
      }}
    >
      <fieldset disabled={disabled}>
        <legend className="bd-subheading">Configure a route</legend>
        <label>
          Provider
          <select value={id} onChange={(e) => setId(e.target.value)}>
            {["groq", "openrouter", "nvidia", "moonshot", "openai"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <div key={id}>
          <label>
            Current compatible model ID
            <input name="model" defaultValue={provider?.model ?? ""} required />
          </label>
          <label>
            Tasks, comma-separated
            <input
              name="tasks"
              defaultValue={
                provider?.tasks.join(",") ??
                "research,classify,outreach,reply,followup,briefing"
              }
              required
            />
          </label>
          <div className="bd-form-grid">
            <label>
              Routing priority
              <input
                name="priority"
                type="number"
                defaultValue={provider?.priority ?? 10}
                required
              />
            </label>
            <label>
              Requests / day
              <input
                name="limit"
                type="number"
                min="1"
                defaultValue={provider?.daily_request_limit ?? 20}
                required
              />
            </label>
            <label>
              Monthly budget (USD)
              <input
                name="budget"
                type="number"
                step="0.01"
                min="0"
                defaultValue={provider?.monthly_budget_usd ?? 0}
                required
              />
            </label>
            <label>
              Input USD / million
              <input
                name="input"
                type="number"
                min="0"
                step="0.000001"
                defaultValue={provider?.input_usd_per_million ?? 0}
                required
              />
            </label>
            <label>
              Output USD / million
              <input
                name="output"
                type="number"
                min="0"
                step="0.000001"
                defaultValue={provider?.output_usd_per_million ?? 0}
                required
              />
            </label>
            <label>
              Maximum output tokens
              <input
                name="tokens"
                type="number"
                min="100"
                max="8192"
                defaultValue={provider?.max_output_tokens ?? 1500}
                required
              />
            </label>
          </div>
          <label className="bd-check">
            <input name="terms" type="checkbox" required />I verified this
            model’s availability, commercial terms, JSON compatibility and
            current pricing.
          </label>
          <label className="bd-check">
            <input
              name="production"
              type="checkbox"
              disabled={id === "nvidia"}
              defaultChecked={provider?.production_allowed ?? false}
            />
            Allow this route in production
          </label>
          <label className="bd-check">
            <input
              name="enabled"
              type="checkbox"
              defaultChecked={provider?.enabled ?? false}
            />
            Enable route
          </label>
        </div>
        <button className="bd-button">Save provider route</button>
      </fieldset>
    </form>
  );
}
