"use client";

import { useState } from "react";
import Link from "next/link";

type ExchangeResult = {
  ok: true;
  refreshToken: string;
  scopes: string;
  gmailEmail: string | null;
  calendarId: string | null;
  calendarTimeZone: string | null;
};

export function OAuthCallbackClient({
  code,
  oauthError,
  scope,
  redirectUri,
}: {
  code?: string;
  oauthError?: string;
  scope?: string;
  redirectUri: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(oauthError ?? null);
  const [result, setResult] = useState<ExchangeResult | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleExchange() {
    if (!code) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/bd/oauth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, redirectUri }),
      });
      const data = (await res.json()) as ExchangeResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to exchange authorization code");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while contacting /api/bd/oauth/google");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    await navigator.clipboard.writeText(
      `BD_GOOGLE_REFRESH_TOKEN=${result.refreshToken}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
          DeleDev Business Development
        </p>
        <h1 className="mt-2 text-2xl font-semibold">
          Google OAuth Callback
        </h1>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
            <p className="font-medium">Authorization error</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {!code && !error && (
          <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
            No authorization code was included in the URL. Start the Google
            authorization flow again and return to this callback page.
          </p>
        )}

        {code && !result && (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Google returned an authorization code. Click below immediately to
              exchange it for your refresh token and verify Gmail + Calendar
              access.
            </p>
            {scope && (
              <p className="break-all rounded-md bg-neutral-100 p-3 font-mono text-xs text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                Scopes: {scope}
              </p>
            )}
            <button
              type="button"
              onClick={handleExchange}
              disabled={loading}
              className="inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              {loading
                ? "Exchanging code..."
                : "Exchange Code & Verify Google Access"}
            </button>
          </div>
        )}

        {result && (
          <div className="mt-6 space-y-5">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
              <p className="font-medium">Google OAuth verified</p>
              <ul className="mt-2 space-y-1 text-xs">
                <li>Gmail: {result.gmailEmail ?? "Not verified"}</li>
                <li>
                  Calendar: {result.calendarId ?? "Not verified"}
                  {result.calendarTimeZone
                    ? ` (${result.calendarTimeZone})`
                    : ""}
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">
                Save this in your server environment (<code>.env.local</code>,
                Vercel, and worker):
              </p>
              <div className="break-all rounded-md bg-neutral-100 p-3 font-mono text-xs text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
                BD_GOOGLE_REFRESH_TOKEN=
                {revealed
                  ? result.refreshToken
                  : `${result.refreshToken.slice(0, 8)}••••••••••••••••••••`}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
                >
                  {copied ? "Copied!" : "Copy env line"}
                </button>
                <button
                  type="button"
                  onClick={() => setRevealed((v) => !v)}
                  className="rounded-lg border border-neutral-300 px-3.5 py-2 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
                >
                  {revealed ? "Hide token" : "Reveal token"}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-neutral-200 pt-4 text-sm dark:border-neutral-800">
          <Link
            href="/admin/business-development"
            className="font-medium underline underline-offset-4"
          >
            Go to Business Development dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
