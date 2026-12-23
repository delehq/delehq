"use client";

import { useActionState, useEffect, useState } from "react";
import { X } from "lucide-react";
import { FormButton } from "@/components/ui/FormButton";
import { PRICING_SELECT_EVENT } from "@/components/site/PricingSection";
import { submitContactForm } from "@/lib/actions/contact.actions";
import type { ContactFormState } from "@/lib/validation/contact";

const initialState: ContactFormState = undefined;

type SelectedTier = {
  name: string;
  price: string;
  timeline: string;
};

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContactForm, initialState);
  const [selectedTier, setSelectedTier] = useState<SelectedTier | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    function onSelectTier(event: Event) {
      const detail = (event as CustomEvent<SelectedTier>).detail;
      if (!detail?.name) return;
      setSelectedTier(detail);
      const prefix = `Interested in: ${detail.name} (${detail.price}, ${detail.timeline})\n\nProject details: `;
      setMessage((prev) => {
        if (!prev.trim() || prev.startsWith("Interested in:")) return prefix;
        return `${prefix}${prev}`;
      });
    }
    window.addEventListener(PRICING_SELECT_EVENT, onSelectTier);
    return () => window.removeEventListener(PRICING_SELECT_EVENT, onSelectTier);
  }, []);

  if (state?.success) {
    return (
      <div className="flex h-[456px] flex-col items-center justify-center gap-2 rounded-2xl bg-black p-8 text-center text-cream">
        <p className="text-[18px] font-medium">Message sent — thanks!</p>
        <p className="text-[14px] text-cream/70">I&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5 rounded-2xl bg-black p-5">
      {/* Honeypot: invisible to real visitors, but naive spam bots fill in
          every field they find. Any value here means it's a bot — see
          lib/actions/contact.actions.ts, which silently drops the submission
          without erroring so the bot has no signal to adapt to. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute h-0 w-0 opacity-0"
        style={{ left: "-9999px" }}
      />
      {selectedTier && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-cream/20 bg-cream/8 px-3.5 py-2.5 text-[14px] text-cream">
          <span className="tabular-nums">
            Selected: <strong>{selectedTier.name}</strong> ({selectedTier.price})
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedTier(null);
              setMessage((prev) =>
                prev.startsWith("Interested in:") ? "" : prev,
              );
            }}
            aria-label="Clear selected package"
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-cream/75 transition-colors hover:bg-cream/15 hover:text-cream"
          >
            <X size={14} />
          </button>
        </div>
      )}
      <Field
        id="name"
        name="name"
        label="Name"
        error={state?.errors?.name?.[0]}
      />
      <Field
        id="email"
        name="email"
        label="Email"
        type="email"
        error={state?.errors?.email?.[0]}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-[14px] text-cream/75">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="resize-none rounded-lg border border-cream/20 bg-transparent px-4 py-3 text-cream outline-none focus:border-cream/55"
        />
        {state?.errors?.message && (
          <p className="text-[13px] text-red">{state.errors.message[0]}</p>
        )}
      </div>
      <FormButton
        type="submit"
        state={pending ? "loading" : "default"}
        className="bg-cream text-black hover:bg-cream/90"
      >
        Send message
      </FormButton>
    </form>
  );
}

function Field({
  id,
  name,
  label,
  type = "text",
  error,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] text-cream/75">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required
        className="rounded-lg border border-cream/20 bg-transparent px-4 py-3 text-cream outline-none focus:border-cream/55"
      />
      {error && <p className="text-[13px] text-red">{error}</p>}
    </div>
  );
}
