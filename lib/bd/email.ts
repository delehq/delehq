import nodemailer from "nodemailer";
import { resolveTxt } from "node:dns/promises";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { Message } from "./types";
import { PermanentError } from "./config";

export function fromAddress() {
  return z.email().parse(process.env.BD_FROM_EMAIL || process.env.GMAIL_USER);
}
export function productionEnabled() {
  return process.env.BD_PRODUCTION_ENABLED === "true";
}
export function messageId(id: string) {
  return `<bd-${id}@${fromAddress().split("@")[1]}>`;
}
export function unsubscribeToken(email: string) {
  const secret = process.env.BD_UNSUBSCRIBE_SECRET;
  if (!secret || secret.length < 32)
    throw new PermanentError(
      "Unsubscribe signing secret is missing or too short",
    );
  return createHmac("sha256", secret).update(email.toLowerCase()).digest("hex");
}
export function constantEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function unsubscribeUrl(email: string) {
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  if (!base || !base.startsWith("https://"))
    throw new PermanentError("An HTTPS site URL is required");
  const url = new URL("/api/bd/unsubscribe", base);
  url.searchParams.set("email", email);
  url.searchParams.set("token", unsubscribeToken(email));
  return url.toString();
}
export async function sendEmail(
  message: Message,
  identity: string,
  fetcher: typeof fetch = fetch,
) {
  if (!productionEnabled())
    throw new PermanentError(
      "Production sending is disabled in the deployment environment",
    );
  const from = fromAddress();
  const optout = unsubscribeUrl(message.recipient);
  const headers: Record<string, string> = {
    "List-Unsubscribe": `<${optout}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    "Message-ID": message.internet_message_id || messageId(message.id),
  };
  if (message.in_reply_to) {
    headers["In-Reply-To"] = message.in_reply_to;
    headers.References = message.in_reply_to;
  }
  const provider = process.env.BD_EMAIL_PROVIDER || "gmail";
  if (provider === "resend") {
    if (!process.env.RESEND_API_KEY)
      throw new PermanentError("Resend API key is missing");
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `bd/${message.id}`,
      },
      body: JSON.stringify({
        from: `${identity} <${from}>`,
        to: [message.recipient],
        subject: message.subject,
        text: message.body,
        headers,
      }),
      signal: AbortSignal.timeout(30000),
      redirect: "error",
    });
    if (!response.ok)
      throw new Error(
        `Email provider returned HTTP ${response.status}; delivery must be reconciled`,
      );
    const result = z
      .object({ id: z.string().min(1) })
      .parse(await response.json());
    return { provider, id: result.id };
  }
  if (
    provider !== "gmail" ||
    !process.env.GMAIL_USER ||
    !process.env.GMAIL_APP_PASSWORD
  )
    throw new PermanentError(
      "Gmail SMTP credentials are missing or email provider is unsupported",
    );
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
  });
  const result = await transporter.sendMail({
    from: { name: identity, address: from },
    to: message.recipient,
    subject: message.subject,
    text: message.body,
    headers,
    messageId: message.internet_message_id || messageId(message.id),
  });
  if (!result.accepted.length)
    throw new Error("SMTP did not accept the recipient");
  return { provider, id: String(result.messageId) };
}
export async function domainReadiness(domain: string, selector: string) {
  if (!/^[a-z0-9.-]+$/i.test(domain) || !/^[a-z0-9_-]+$/i.test(selector))
    throw new PermanentError("Invalid email domain or DKIM selector");
  async function txt(name: string) {
    try {
      return (await resolveTxt(name)).map((v) => v.join(""));
    } catch {
      return [];
    }
  }
  const [spf, dkim, dmarc] = await Promise.all([
    txt(domain),
    txt(`${selector}._domainkey.${domain}`),
    txt(`_dmarc.${domain}`),
  ]);
  return {
    spf: spf.some((v) => /^v=spf1\s/i.test(v)),
    dkim: dkim.some((v) => /p=[A-Za-z0-9+/]{20}/.test(v)),
    dmarc: dmarc.some((v) => /^v=DMARC1;/i.test(v)),
    note: "DNS presence does not prove alignment or inbox delivery. Verify provider domain ownership and a real test message before activation.",
  };
}
export function verifyBridgeSignature(
  body: string,
  id: string,
  timestamp: string,
  signature: string,
  secret: string,
  now = Date.now(),
) {
  if (
    !/^[\w-]{8,200}$/.test(id) ||
    !/^\d{10}$/.test(timestamp) ||
    Math.abs(now / 1000 - Number(timestamp)) > 300 ||
    secret.length < 32
  )
    return false;
  const expected = createHmac("sha256", secret)
    .update(`${id}.${timestamp}.${body}`)
    .digest("hex");
  return constantEqual(signature, expected);
}
