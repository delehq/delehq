import { z } from "zod";
import { serviceStore, checked, stopConversation } from "@/lib/bd/store";
import { constantEqual, unsubscribeToken } from "@/lib/bd/email";
import { apiError } from "@/lib/bd/http";

export const runtime = "nodejs";
function validated(request: Request) {
  const q = new URL(request.url).searchParams;
  const email = z.email().parse(q.get("email")).toLowerCase();
  if (!constantEqual(q.get("token") ?? "", unsubscribeToken(email)))
    throw new Error("Invalid unsubscribe token");
  return email;
}
export async function GET(request: Request) {
  try {
    validated(request);
    return new Response(
      '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribe from DeleDev</title><body style="font:18px system-ui;max-width:40rem;margin:4rem auto;padding:1rem"><h1>Stop DeleDev business emails</h1><p>Confirm below to stop automated prospecting emails.</p><form method="post"><button style="font:inherit;padding:.7rem 1rem">Unsubscribe</button></form></body></html>',
      {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
        },
      },
    );
  } catch {
    return new Response("Invalid unsubscribe link", { status: 400 });
  }
}
export async function POST(request: Request) {
  try {
    const email = validated(request);
    const db = serviceStore();
    checked(
      await db
        .from("bd_suppressions")
        .upsert(
          { email, reason: "Signed unsubscribe link" },
          { onConflict: "email", ignoreDuplicates: true },
        ),
    );
    const contact = checked(
      await db
        .from("bd_contacts")
        .select("id")
        .eq("email", email)
        .maybeSingle(),
    );
    if (contact)
      for (const conv of checked(
        await db
          .from("bd_conversations")
          .select("id")
          .eq("contact_id", contact.id),
      ))
        await stopConversation(db, conv.id, "Unsubscribed", true);
    return new Response(
      "You have been unsubscribed from DeleDev automated business emails.",
      {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    return apiError(error);
  }
}
