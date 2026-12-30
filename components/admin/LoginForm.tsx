"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FormButton } from "@/components/ui/FormButton";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email")),
      password: String(formData.get("password")),
    });

    setPending(false);
    if (signInError) {
      setError("Invalid email or password.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-[380px] flex-col gap-5 rounded-2xl border border-white/12 bg-[#15171c] p-7 text-white"
    >
      <div>
        <p className="font-mono-code text-[11px] tracking-[0.08em] text-white/50 uppercase">
          DELEDEV CONSOLE
        </p>
        <h1 className="mt-1 font-geist text-[22px] font-semibold tracking-[-0.02em] text-white">
          Admin sign in
        </h1>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-[13px] font-medium text-white/70">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="rounded-lg border border-white/15 bg-[#0d0e11] px-4 py-3 text-[15px] text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#d6dce6]"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-[13px] font-medium text-white/70">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="rounded-lg border border-white/15 bg-[#0d0e11] px-4 py-3 text-[15px] text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#d6dce6]"
        />
      </div>
      {error && <p className="text-[13px] text-[#fda4af]">{error}</p>}
      <FormButton
        type="submit"
        state={pending ? "loading" : "default"}
        className="mt-1 cursor-pointer bg-[#d6dce6] font-semibold text-[#0d0e11] hover:bg-white"
      >
        Sign in
      </FormButton>
    </form>
  );
}
