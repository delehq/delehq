import { z } from "zod";
import { AccessError, requireBdRole } from "@/lib/bd/auth";
import { apiError, boundedBody, rateLimit, sameOrigin } from "@/lib/bd/http";

const BodySchema = z.object({
  code: z.string().trim().min(10).max(2048),
  redirectUri: z.string().url().optional(),
});

function allowedRedirectUris(requestUrl: string): Set<string> {
  const allowed = new Set<string>([
    `${new URL(requestUrl).origin}/oauth2callback`,
    "https://deledev.com/oauth2callback",
  ]);
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    const siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL).origin;
    allowed.add(`${siteOrigin}/oauth2callback`);
    allowed.add(`${siteOrigin.replace("://www.", "://")}/oauth2callback`);
  }
  return allowed;
}

export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await requireBdRole(["owner"]);
    await rateLimit("bd_google_oauth", 10);

    const clientId = process.env.BD_GOOGLE_CLIENT_ID;
    const clientSecret = process.env.BD_GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new AccessError(
        "BD_GOOGLE_CLIENT_ID and BD_GOOGLE_CLIENT_SECRET must be configured on the server",
        503,
      );
    }

    const raw = await boundedBody(request, 8192);
    const body = BodySchema.parse(JSON.parse(raw || "{}"));

    const allowed = allowedRedirectUris(request.url);
    const redirectUri = body.redirectUri ?? "https://deledev.com/oauth2callback";
    if (!allowed.has(redirectUri)) {
      throw new AccessError("Unsupported OAuth redirect URI", 400);
    }

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: body.code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(15000),
    });

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      scope?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenRes.ok) {
      return Response.json(
        {
          error:
            tokenData.error_description ||
            tokenData.error ||
            "Google token exchange failed",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!tokenData.refresh_token) {
      return Response.json(
        {
          error:
            "Google did not return a refresh token. Re-authorize with prompt=consent and access_type=offline.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const calendarId = process.env.BD_CALENDAR_ID || "primary";
    const authHeaders = {
      Authorization: `Bearer ${tokenData.access_token ?? ""}`,
    };

    let gmailEmail: string | null = null;
    let calendarTimeZone: string | null = null;
    let resolvedCalendarId: string | null = null;

    if (tokenData.access_token) {
      const [gmailRes, calRes] = await Promise.all([
        fetch("https://www.googleapis.com/gmail/v1/users/me/profile", {
          headers: authHeaders,
          signal: AbortSignal.timeout(10000),
        }).catch(() => null),
        fetch(
          `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}`,
          {
            headers: authHeaders,
            signal: AbortSignal.timeout(10000),
          },
        ).catch(() => null),
      ]);

      if (gmailRes?.ok) {
        const profile = (await gmailRes.json()) as { emailAddress?: string };
        gmailEmail = profile.emailAddress ?? null;
      }
      if (calRes?.ok) {
        const cal = (await calRes.json()) as { id?: string; timeZone?: string };
        resolvedCalendarId = cal.id ?? calendarId;
        calendarTimeZone = cal.timeZone ?? null;
      }
    }

    return Response.json(
      {
        ok: true,
        refreshToken: tokenData.refresh_token,
        scopes: tokenData.scope ?? "",
        gmailEmail,
        calendarId: resolvedCalendarId,
        calendarTimeZone,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
