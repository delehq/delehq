import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { DeferredError } from "./config";
import { checked, enqueue, type Store } from "./store";
import { fromAddress } from "./email";

export async function googleRequest(path: string, init: RequestInit = {}) {
  const {
    BD_GOOGLE_CLIENT_ID,
    BD_GOOGLE_CLIENT_SECRET,
    BD_GOOGLE_REFRESH_TOKEN,
  } = process.env;
  if (
    !BD_GOOGLE_CLIENT_ID ||
    !BD_GOOGLE_CLIENT_SECRET ||
    !BD_GOOGLE_REFRESH_TOKEN
  )
    throw new DeferredError(
      "Business inbox/calendar OAuth credentials are not configured",
      3600000,
    );
  const oauth = new OAuth2Client({
    clientId: BD_GOOGLE_CLIENT_ID,
    clientSecret: BD_GOOGLE_CLIENT_SECRET,
    transporterOptions: { timeout: 15000 },
  });
  oauth.setCredentials({ refresh_token: BD_GOOGLE_REFRESH_TOKEN });
  const token = await oauth.getAccessToken();
  if (!token.token) throw new Error("Google token refresh failed");
  const response = await fetch(`https://www.googleapis.com/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token.token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    signal: AbortSignal.timeout(20000),
    redirect: "error",
  });
  if (!response.ok) {
    const error = new Error(`Google API HTTP ${response.status}`);
    Object.assign(error, { status: response.status });
    throw error;
  }
  return response.json() as Promise<unknown>;
}
type Part = { mimeType?: string; body?: { data?: string }; parts?: Part[] };
export function plainText(part: Part): string {
  if (part.mimeType === "text/plain" && part.body?.data)
    return Buffer.from(part.body.data, "base64url").toString("utf8");
  return (part.parts ?? []).map(plainText).filter(Boolean).join("\n");
}
function address(header: string) {
  return (
    header.match(/<([^>]+)>/)?.[1]?.toLowerCase() || header.trim().toLowerCase()
  );
}
export async function pollInbox(db: Store, pageToken?: string) {
  const params = new URLSearchParams({
    q: `to:${fromAddress()} newer_than:7d -from:${fromAddress()}`,
    maxResults: "5",
  });
  if (pageToken) params.set("pageToken", pageToken);
  const list = z
    .object({
      messages: z.array(z.object({ id: z.string() })).optional(),
      nextPageToken: z.string().optional(),
    })
    .parse(await googleRequest(`gmail/v1/users/me/messages?${params}`));
  for (const item of list.messages ?? []) {
    const existing = checked(
      await db
        .from("bd_tasks")
        .select("id")
        .eq("dedupe_key", `gmail:${item.id}`)
        .maybeSingle(),
    );
    if (existing) continue;
    const raw = z
      .object({
        id: z.string(),
        internalDate: z.string(),
        payload: z
          .object({
            headers: z.array(z.object({ name: z.string(), value: z.string() })),
          })
          .passthrough(),
      })
      .parse(
        await googleRequest(
          `gmail/v1/users/me/messages/${encodeURIComponent(item.id)}?format=full`,
        ),
      );
    const header = (name: string) =>
      raw.payload.headers.find((h) => h.name.toLowerCase() === name)?.value ??
      "";
    const text = plainText(raw.payload as Part);
    if (!text.trim()) continue;
    const to = address(header("To").split(",")[0]);
    if (to !== fromAddress()) continue;
    const authentication = header("Authentication-Results");
    // Trust only Gmail's receiving authentication result, never arbitrary X-headers.
    const authenticated =
      /^mx\.google\.com;/i.test(authentication.trim()) &&
      /\bdmarc=pass\b/i.test(authentication);
    await enqueue(
      db,
      "inbox",
      {
        type: "inbound",
        provider: "gmail",
        provider_message_id: raw.id,
        message_id: header("Message-ID") || `<gmail-${raw.id}@gmail.invalid>`,
        in_reply_to: header("In-Reply-To") || null,
        references: header("References").match(/<[^>]+>/g) ?? [],
        from: address(header("From")),
        to,
        subject: header("Subject").slice(0, 250),
        text: text.slice(0, 50000),
        sender_authenticated: authenticated,
        automated:
          Boolean(
            header("Auto-Submitted") && header("Auto-Submitted") !== "no",
          ) || Boolean(header("List-ID")),
        received_at: new Date(Number(raw.internalDate)).toISOString(),
      },
      `gmail:${item.id}`,
      new Date(),
      20,
    );
  }
  if (list.nextPageToken)
    await enqueue(
      db,
      "inbox_poll",
      { page_token: list.nextPageToken },
      `gmail-page:${list.nextPageToken}`,
    );
  return { processed: list.messages?.length ?? 0 };
}
