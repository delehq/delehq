import { z } from "zod";
import { AccessError } from "./auth";
import { PermanentError } from "./config";
import { constantEqual } from "./email";
import { serviceStore, checked } from "./store";

export async function rateLimit(key: string, max = 60) {
  if (
    !checked(
      await serviceStore().rpc("bd_rate_limit", { p_key: key, p_max: max }),
    )
  )
    throw new AccessError("Too many requests. Retry in one minute.", 429);
}

export async function boundedBody(request: Request, maxBytes = 256000) {
  if (Number(request.headers.get("content-length")) > maxBytes)
    throw new AccessError("Request is too large", 413);
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      throw new AccessError("Request is too large", 413);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = new Set([new URL(request.url).origin]);
  if (process.env.NEXT_PUBLIC_SITE_URL)
    allowed.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
  if (!origin || !allowed.has(origin))
    throw new AccessError("Same-origin request required", 403);
}
export function bearer(request: Request, secret: string | undefined) {
  if (!secret || secret.length < 32)
    throw new AccessError("Endpoint is not configured", 503);
  if (
    !constantEqual(
      request.headers.get("authorization") ?? "",
      `Bearer ${secret}`,
    )
  )
    throw new AccessError("Unauthorized", 401);
}
export function apiError(error: unknown) {
  if (error instanceof AccessError)
    return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof z.ZodError)
    return Response.json(
      {
        error: "Input validation failed",
        issues: error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  if (error instanceof SyntaxError)
    return Response.json(
      { error: "Request must contain valid JSON" },
      { status: 400 },
    );
  if (error instanceof PermanentError)
    return Response.json({ error: error.message }, { status: 400 });
  console.error(
    "Business Development request failed; check database and configuration",
  );
  return Response.json(
    {
      error:
        "Operation failed. Verify database setup and server configuration; no success has been recorded.",
    },
    { status: 500 },
  );
}
