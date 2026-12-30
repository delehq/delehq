"use client";

import { useActionState, useEffect, useState } from "react";
import { X } from "lucide-react";
import { FormButton } from "@/components/ui/FormButton";
import { PRICING_SELECT_EVENT } from "@/components/site/PricingSection";
import { submitContactForm } from "@/lib/actions/contact.actions";
import type { ContactFormState } from "@/lib/validation/contact";
import { cn } from "@/lib/utils";

export const CONTACT_PRESET_EVENT = "deledev:contact-preset";

const initialState: ContactFormState = undefined;

type SelectedTier = {
  name: string;
  price: string;
  timeline: string;
};

type ContactPreset = {
  need: string;
  budget: string;
};

export function ContactForm({
  tone = "pale",
}: {
  tone?: "pale" | "dark";
}) {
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
        if (!prev.trim() || prev.startsWith("Interested in:") || prev.startsWith("Hi Ayodele,")) {
          return prefix;
        }
        return `${prefix}${prev}`;
      });
    }

    function onPreset(event: Event) {
      const detail = (event as CustomEvent<ContactPreset>).detail;
      if (!detail?.need) return;
      const budgetPart = detail.budget ? ` (${detail.budget})` : "";
      const draft = `Hi Ayodele, I'm looking to build ${detail.need}${budgetPart}.\n\nHere are a few details on our goals and timeline: `;
      setMessage((prev) => {
        if (!prev.trim() || prev.startsWith("Hi Ayodele,") || prev.startsWith("Interested in:")) {
          return draft;
        }
        return `${draft}\n${prev}`;
      });
    }

    window.addEventListener(PRICING_SELECT_EVENT, onSelectTier);
    window.addEventListener(CONTACT_PRESET_EVENT, onPreset);
    return () => {
      window.removeEventListener(PRICING_SELECT_EVENT, onSelectTier);
      window.removeEventListener(CONTACT_PRESET_EVENT, onPreset);
    };
  }, []);

  const isPale = tone === "pale";

  if (state?.success) {
    return (
      <div
        className={cn(
          "flex min-h-[380px] flex-col items-center justify-center gap-2 rounded-2xl p-8 text-center",
          isPale
            ? "bg-cinema-deep text-white"
            : "border border-white/14 bg-cinema-surface text-white",
        )}
      >
        <p className="font-geist text-[22px] font-medium">
          Message sent — thanks!
        </p>
        <p className="text-[15px] text-white/75">
          I&apos;ll review your brief and follow up promptly.
        </p>
      </div>
    );
  }

  return (
    <form
      action={action}
      className={cn(
        "flex flex-col gap-4 rounded-2xl p-6 tablet:p-7",
        isPale
          ? "bg-cinema-deep text-white"
          : "border border-white/14 bg-cinema-surface text-white",
      )}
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

      {selectedTier && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-cinema-sage/40 bg-cinema-sage/15 px-3.5 py-2.5 text-[13px] text-white">
          <span className="tabular-nums">
            Selected scope: <strong>{selectedTier.name}</strong> (
            {selectedTier.price})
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
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
        <Field
          id="name"
          name="name"
          label="Your name"
          placeholder="Alex Rivera"
          autoComplete="name"
          error={state?.errors?.name?.[0]}
        />
        <Field
          id="email"
          name="email"
          label="Work email"
          type="email"
          placeholder="alex@company.com"
          autoComplete="email"
          error={state?.errors?.email?.[0]}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="message"
          className="font-mono-code text-[11px] tracking-[0.05em] text-white/75 uppercase"
        >
          Project brief
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me what you're building, key integrations, and target launch window..."
          className="resize-none rounded-lg border border-white/18 bg-white/[0.04] px-4 py-3 text-[15px] text-white placeholder:text-white/45 outline-none transition-colors focus:border-cinema-mint"
        />
        {state?.errors?.message && (
          <p className="text-[13px] text-[#ff8aa1]">
            {state.errors.message[0]}
          </p>
        )}
      </div>

      <FormButton
        type="submit"
        state={pending ? "loading" : "default"}
        className="mt-1 h-[48px] cursor-pointer rounded-[9px] bg-cinema-sage text-[14px] font-semibold text-cinema-deep hover:bg-white"
      >
        Send project brief
      </FormButton>
    </form>
  );
}

function Field({
  id,
  name,
  label,
  placeholder,
  type = "text",
  autoComplete,
  error,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="font-mono-code text-[11px] tracking-[0.05em] text-white/75 uppercase"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        placeholder={placeholder}
        className="rounded-lg border border-white/18 bg-white/[0.04] px-4 py-3 text-[15px] text-white placeholder:text-white/45 outline-none transition-colors focus:border-cinema-mint"
      />
      {error && <p className="text-[13px] text-[#ff8aa1]">{error}</p>}
    </div>
  );
}
