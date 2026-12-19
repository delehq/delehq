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
        setError(data.error || "Could not complete Google connection");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while completing Google connection");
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
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16">
      <div className="rounded-xl border border-neutral-200 bg-white p-8 text-neutral-900 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
          DeleDev Business Development
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900">
          {result ? "Google Account Connected" : "Connect Google Account"}
        </h1>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-medium">Connection interrupted</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {!code && !error && (
          <p className="mt-4 text-sm text-neutral-600">
            This page completes your private Google Workspace connection for
            inbox monitoring and meeting scheduling.
          </p>
        )}

        {code && !result && (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-neutral-600">
              Google approved access to your business inbox and calendar. Click
              below to finish connecting your account.
            </p>
            <button
              type="button"
              onClick={handleExchange}
              disabled={loading}
              className="inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
            >
              {loading ? "Connecting..." : "Complete Connection"}
            </button>
          </div>
        )}

        {result && (
          <div className="mt-6 space-y-5">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-medium">
                Your inbox and calendar are connected and ready.
              </p>
              <ul className="mt-2 space-y-1 text-xs text-emerald-800">
                <li>Inbox: {result.gmailEmail ?? "Connected"}</li>
                <li>
                  Calendar: {result.calendarId ?? "primary"}
                  {result.calendarTimeZone
                    ? ` (${result.calendarTimeZone})`
                    : ""}
                </li>
              </ul>
            </div>

            <details className="rounded-lg border border-neutral-200 p-4 text-sm">
              <summary className="cursor-pointer font-medium text-neutral-700">
                Copy connection token (if updating hosting credentials)
              </summary>
              <div className="mt-3 space-y-2">
                <div className="break-all rounded-md bg-neutral-100 p-3 font-mono text-xs text-neutral-800">
                  BD_GOOGLE_REFRESH_TOKEN=
                  {revealed
                    ? result.refreshToken
                    : `${result.refreshToken.slice(0, 8)}••••••••••••••••••••`}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800"
                  >
                    {copied ? "Copied!" : "Copy token"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevealed((v) => !v)}
                    className="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
                  >
                    {revealed ? "Hide" : "Reveal"}
                  </button>
                </div>
              </div>
            </details>
          </div>
        )}

        <div className="mt-8 border-t border-neutral-200 pt-4 text-sm">
          <Link
            href="/admin/business-development"
            className="font-medium text-neutral-900 underline underline-offset-4"
          >
            Return to Business Development dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
