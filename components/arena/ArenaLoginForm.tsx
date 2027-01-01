"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ArenaLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }
    router.replace("/arena");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="arena-email"
          className="font-mono-code text-[11px] tracking-[0.08em] text-white/60 uppercase"
        >
          Email
        </label>
        <input
          id="arena-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-11 rounded-lg border border-white/14 bg-[#0d0e11] px-3.5 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="arena-password"
          className="font-mono-code text-[11px] tracking-[0.08em] text-white/60 uppercase"
        >
          Password
        </label>
        <input
          id="arena-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="h-11 rounded-lg border border-white/14 bg-[#0d0e11] px-3.5 text-[14px] text-white placeholder:text-white/30 focus:border-[#d6dce6] focus:outline-none"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-[#fda4af]/35 bg-[#261417] px-3.5 py-2.5 text-[13px] text-[#fda4af]"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-1 h-11 cursor-pointer rounded-lg bg-[#d6dce6] text-[14px] font-semibold text-[#0d0e11] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Enter Income Arena"}
      </button>
    </form>
  );
}
