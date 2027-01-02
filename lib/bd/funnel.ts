type FunnelLead = { contact_id: string | null; qualified_at: string | null; status: string; source_url: string; estimated_value_usd?: number | null };
type FunnelMessage = { sender: string; recipient: string; status: string; direction: string; kind: string; sent_at: string | null };
export function salesFunnelMetrics(leads: FunnelLead[], messages: FunnelMessage[]) {
  const unique = (values: (string | null)[]) => new Set(values.filter(Boolean)).size;
  const initial = messages.filter(m => m.direction === "outbound" && m.kind === "initial" && m.sent_at);
  const delivered = initial.filter(m => m.status === "delivered");
  const bounced = initial.filter(m => m.status === "bounced");
  const deliveredRecipients = new Set(delivered.map(m => m.recipient.toLowerCase()));
  const replies = messages.filter(m => m.direction === "inbound");
  const qualified = leads.filter(l => l.qualified_at && !["disqualified","lost","unsubscribed","closed"].includes(l.status) && !/openstreetmap\.org|google\.com\/maps|maps\.google\.com/i.test(l.source_url));
  return {
    qualified_prospects: unique(qualified.map(l => l.contact_id)),
    qualified_pipeline_usd: qualified.reduce((sum,l)=>sum+(l.estimated_value_usd ?? 0),0),
    initial_sent: unique(initial.map(m => m.recipient.toLowerCase())),
    initial_delivered: unique(delivered.map(m => m.recipient.toLowerCase())),
    initial_bounced: unique(bounced.map(m => m.recipient.toLowerCase())),
    replying_prospects: unique(replies.map(m => m.sender.toLowerCase()).filter(sender => deliveredRecipients.has(sender))),
    initial_bounce_rate: initial.length ? bounced.length / initial.length : 0,
  };
}
