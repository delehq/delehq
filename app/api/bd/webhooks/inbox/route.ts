import { serviceStore, enqueue } from "@/lib/bd/store";
import { InboxEvent } from "@/lib/bd/conversations";
import { boundedBody, apiError } from "@/lib/bd/http";
import { AccessError } from "@/lib/bd/auth";
import { verifyBridgeSignature } from "@/lib/bd/email";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const secret = process.env.BD_INBOX_WEBHOOK_SECRET;
    if (!secret) throw new AccessError("Inbox bridge is not configured", 503);
    const raw = await boundedBody(request);
    const id = request.headers.get("x-bd-id") ?? "";
    if (
      !verifyBridgeSignature(
        raw,
        id,
        request.headers.get("x-bd-timestamp") ?? "",
        request.headers.get("x-bd-signature") ?? "",
        secret,
      )
    )
      throw new AccessError("Invalid webhook signature or timestamp", 401);
    const event = InboxEvent.parse(JSON.parse(raw));
    const task = await enqueue(
      serviceStore(),
      "inbox",
      event,
      `webhook:${id}`,
      new Date(),
      30,
    );
    return Response.json({ accepted: true, task_id: task }, { status: 202 });
  } catch (error) {
    return apiError(error);
  }
}
