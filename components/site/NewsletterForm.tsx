"use client";

import { useActionState } from "react";
import { FormButton } from "@/components/ui/FormButton";
import { submitNewsletterSignup } from "@/lib/actions/newsletter.actions";
import type { NewsletterFormState } from "@/lib/validation/newsletter";

const initialState: NewsletterFormState = undefined;

export function NewsletterForm() {
  const [state, action, pending] = useActionState(
    submitNewsletterSignup,
    initialState,
  );

  if (state?.success) {
    return (
      <div className="rounded-2xl border border-cinema-sage/35 bg-cinema-surface p-6 text-center text-white">
        <p className="font-geist text-[17px] font-medium">
          {state.alreadySubscribed
            ? "You're already on the list!"
            : "You're in — thanks!"}
        </p>
        <p className="mt-1 text-[14px] text-white/70">
          {state.alreadySubscribed
            ? "That email is already subscribed."
            : "Check your inbox to confirm your subscription."}
        </p>
      </div>
    );
  }

  return (
    <form
      action={action}
      className="flex flex-col gap-4 rounded-2xl border border-white/14 bg-cinema-surface p-6 tablet:flex-row tablet:items-end tablet:gap-3"
    >
      {/* Honeypot */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute h-0 w-0 opacity-0"
        style={{ left: "-9999px" }}
      />
      <div className="flex flex-1 flex-col gap-2">
        <label
          htmlFor="newsletter-email"
          className="font-mono-code text-[11px] tracking-[0.06em] text-cinema-sage uppercase"
        >
          Get new engineering articles in your inbox
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
          className="rounded-lg border border-white/18 bg-white/[0.04] px-4 py-3 text-[15px] text-white placeholder:text-white/45 outline-none transition-colors focus:border-cinema-mint"
        />
        {state?.error && (
          <p className="text-[13px] text-[#ff8aa1]">{state.error}</p>
        )}
      </div>
      <FormButton
        type="submit"
        state={pending ? "loading" : "default"}
        className="h-[48px] cursor-pointer rounded-[9px] bg-cinema-sage px-6 text-[14px] font-semibold text-cinema-deep hover:bg-white"
      >
        Subscribe
      </FormButton>
    </form>
  );
}
