import { createHmac } from "node:crypto";
import { z } from "zod";
import { serviceStore, enqueue } from "@/lib/bd/store";
import { boundedBody, apiError } from "@/lib/bd/http";
import { AccessError } from "@/lib/bd/auth";
import { constantEqual } from "@/lib/bd/email";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const secret = process.env.RESEND_WEBHOOK_SECRET;
    if (!secret?.startsWith("whsec_"))
      throw new AccessError("Resend webhook is not configured", 503);
    const raw = await boundedBody(request);
    const id = request.headers.get("svix-id") ?? "",
      stamp = request.headers.get("svix-timestamp") ?? "";
    if (
      !/^\d{10}$/.test(stamp) ||
      Math.abs(Date.now() / 1000 - Number(stamp)) > 300 ||
      !id
    )
      throw new AccessError("Expired webhook", 401);
    const expected = createHmac(
      "sha256",
      Buffer.from(secret.slice(6), "base64"),
    )
      .update(`${id}.${stamp}.${raw}`)
      .digest("base64");
    if (
      !(request.headers.get("svix-signature") ?? "")
        .split(" ")
        .some((s) => s.startsWith("v1,") && constantEqual(s.slice(3), expected))
    )
      throw new AccessError("Invalid webhook signature", 401);
    const event = z
      .object({
        type: z.string(),
        created_at: z.iso.datetime(),
        data: z.object({ email_id: z.string() }),
      })
      .parse(JSON.parse(raw));
    const kind =
      event.type === "email.delivered"
        ? "delivered"
        : event.type === "email.bounced"
          ? "bounce"
          : event.type === "email.complained"
            ? "complaint"
            : null;
    if (kind)
      await enqueue(
        serviceStore(),
        "inbox",
        {
          type: kind,
          provider: "resend",
          provider_message_id: event.data.email_id,
          occurred_at: event.created_at,
        },
        `resend:${id}`,
        new Date(),
        30,
      );
    return Response.json({ accepted: true });
  } catch (error) {
    return apiError(error);
  }
}
