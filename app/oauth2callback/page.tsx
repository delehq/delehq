import Link from "next/link";
import { requireBdRole } from "@/lib/bd/auth";
import { OAuthCallbackClient } from "./OAuthCallbackClient";

export const metadata = {
  title: "Google OAuth Callback | DeleDev",
  robots: { index: false, follow: false },
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function OAuth2CallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  let authError: string | null = null;
  try {
    await requireBdRole(["owner"]);
  } catch (error) {
    authError =
      error instanceof Error ? error.message : "Owner sign-in required";
  }

  if (authError) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-16">
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
          <h1 className="text-xl font-semibold">Owner sign-in required</h1>
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
            {authError}
          </p>
          <div className="mt-6">
            <Link
              href="/admin/login"
              className="inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
            >
              Sign in to Admin
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const redirectUri = "https://deledev.com/oauth2callback";
  return (
    <OAuthCallbackClient
      code={first(params.code)}
      oauthError={first(params.error)}
      scope={first(params.scope)}
      redirectUri={redirectUri}
    />
  );
}
