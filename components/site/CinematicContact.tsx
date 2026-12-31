"use client";

import { useActionState, useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowUpRight, Check, RotateCcw, X } from "lucide-react";
import { SectionRule } from "@/components/site/SectionRule";
import { PRICING_SELECT_EVENT } from "@/components/site/PricingSection";
import { FormButton } from "@/components/ui/FormButton";
import { WHATSAPP_URL } from "@/lib/constants";
import { submitContactForm } from "@/lib/actions/contact.actions";
import type { ContactFormState } from "@/lib/validation/contact";
import type { SocialLink } from "@/types/database.types";
import { cn } from "@/lib/utils";

type WizardOption = {
  id: string;
  label: string;
  phrase: string;
  glyph:
    | "cube"
    | "diamond"
    | "orbit"
    | "crown"
    | "rocket"
    | "layers"
    | "pulse"
    | "compass"
    | "tier1"
    | "tier2"
    | "tier3"
    | "tier4";
};

const STEP_1_OPTIONS: WizardOption[] = [
  {
    id: "web",
    label: "A new web platform",
    phrase: "a new web platform",
    glyph: "cube",
  },
  {
    id: "mobile",
    label: "A mobile app",
    phrase: "a cross-platform mobile app",
    glyph: "diamond",
  },
  {
    id: "ai",
    label: "An AI & automation system",
    phrase: "an AI & automation system",
    glyph: "orbit",
  },
  {
    id: "arch",
    label: "Backend & cloud architecture",
    phrase: "backend & cloud architecture",
    glyph: "crown",
  },
];

const STEP_2_OPTIONS: WizardOption[] = [
  {
    id: "mvp",
    label: "Launching from 0 to 1",
    phrase: "to launch from 0 to 1",
    glyph: "rocket",
  },
  {
    id: "ops",
    label: "Automating manual ops",
    phrase: "to automate manual operations",
    glyph: "layers",
  },
  {
    id: "scale",
    label: "Scaling an existing system",
    phrase: "to scale an existing product",
    glyph: "pulse",
  },
  {
    id: "partner",
    label: "Ongoing senior engineering",
    phrase: "with ongoing senior engineering support",
    glyph: "compass",
  },
];

const STEP_3_OPTIONS: WizardOption[] = [
  {
    id: "5k-12k",
    label: "$5,000 – $12,000",
    phrase: "in the $5,000 – $12,000 range",
    glyph: "tier1",
  },
  {
    id: "12k-25k",
    label: "$12,000 – $25,000",
    phrase: "in the $12,000 – $25,000 range",
    glyph: "tier2",
  },
  {
    id: "25k+",
    label: "$25,000+",
    phrase: "with a $25,000+ scope",
    glyph: "tier3",
  },
  {
    id: "discuss",
    label: "Let's scope it together",
    phrase: "and would love to scope it together",
    glyph: "tier4",
  },
];

type SelectedPricingTier = {
  name: string;
  price: string;
  timeline: string;
};

// Animated architectural geometric wireframe glyphs
function WireframeGlyph({ type }: { type: WizardOption["glyph"] }) {
  return (
    <motion.svg
      viewBox="0 0 56 56"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-12 w-12"
      whileHover={{ scale: 1.08 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {type === "cube" && (
        <motion.g
          animate={{ rotate: [0, 3, 0, -3, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          style={{ originX: "28px", originY: "28px" }}
        >
          <polygon points="28,8 46,17 46,39 28,48 10,39 10,17" />
          <line x1="28" y1="8" x2="28" y2="28" />
          <line x1="28" y1="28" x2="46" y2="17" />
          <line x1="28" y1="28" x2="10" y2="17" />
          <line x1="28" y1="28" x2="28" y2="48" />
          <polygon
            points="28,17 37,22 37,34 28,39 19,34 19,22"
            strokeOpacity="0.7"
          />
          <line x1="10" y1="39" x2="28" y2="28" strokeOpacity="0.4" />
          <line x1="46" y1="39" x2="28" y2="28" strokeOpacity="0.4" />
        </motion.g>
      )}

      {type === "diamond" && (
        <motion.g
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ originX: "28px", originY: "28px" }}
        >
          <polygon points="28,7 49,28 28,49 7,28" />
          <polygon points="28,13 43,28 28,43 13,28" />
          <polygon points="28,19 37,28 28,37 19,28" />
          <polygon points="28,24 32,28 28,32 24,28" />
        </motion.g>
      )}

      {type === "orbit" && (
        <g>
          <circle cx="28" cy="28" r="17" />
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
            style={{ originX: "28px", originY: "28px" }}
          >
            <ellipse
              cx="28"
              cy="28"
              rx="22"
              ry="7.5"
              transform="rotate(24 28 28)"
            />
            <circle cx="47" cy="36" r="2.2" fill="currentColor" stroke="none" />
          </motion.g>
          <circle cx="28" cy="28" r="4" />
        </g>
      )}

      {type === "crown" && (
        <motion.g
          animate={{ y: [0, -2, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M13 39L9 19L20 27L28 13L36 27L47 19L43 39Z" />
          <ellipse cx="28" cy="39" rx="15" ry="4" />
          <line x1="20" y1="27" x2="21" y2="39" strokeOpacity="0.55" />
          <line x1="28" y1="13" x2="28" y2="39" strokeOpacity="0.55" />
          <line x1="36" y1="27" x2="35" y2="39" strokeOpacity="0.55" />
          <circle cx="9" cy="17" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="28" cy="11" r="2" fill="currentColor" stroke="none" />
          <circle cx="47" cy="17" r="1.8" fill="currentColor" stroke="none" />
        </motion.g>
      )}

      {type === "rocket" && (
        <motion.g
          animate={{ y: [0, -2.5, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M28 9C35 16 37 25 36 35H20C19 25 21 16 28 9Z" />
          <path d="M20 28L13 35V41L20 37" />
          <path d="M36 28L43 35V41L36 37" />
          <circle cx="28" cy="23" r="3.5" />
          <line x1="24" y1="42" x2="32" y2="42" />
          <line x1="26" y1="46" x2="30" y2="46" />
        </motion.g>
      )}

      {type === "layers" && (
        <motion.g
          animate={{ y: [0, -1.8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <polygon points="28,11 46,20 28,29 10,20" />
          <polyline points="10,28 28,37 46,28" />
          <polyline points="10,36 28,45 46,36" />
        </motion.g>
      )}

      {type === "pulse" && (
        <g>
          <rect x="9" y="13" width="38" height="30" rx="4" />
          <motion.path
            d="M14 31H20L24 21L30 35L34 27H42"
            initial={{ pathLength: 0.4 }}
            animate={{ pathLength: [0.4, 1, 1, 0.4] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          />
        </g>
      )}

      {type === "compass" && (
        <g>
          <circle cx="28" cy="28" r="18" />
          <motion.polygon
            points="28,14 33,28 28,42 23,28"
            animate={{ rotate: [0, 18, 0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            style={{ originX: "28px", originY: "28px" }}
          />
          <circle cx="28" cy="28" r="2.2" fill="currentColor" stroke="none" />
        </g>
      )}

      {type === "tier1" && (
        <g>
          <circle cx="28" cy="28" r="14" />
          <circle cx="28" cy="28" r="5" />
          <line x1="28" y1="8" x2="28" y2="14" />
          <line x1="28" y1="42" x2="28" y2="48" />
        </g>
      )}

      {type === "tier2" && (
        <g>
          <circle cx="22" cy="28" r="12" />
          <circle cx="34" cy="28" r="12" />
          <circle cx="28" cy="28" r="3" fill="currentColor" stroke="none" />
        </g>
      )}

      {type === "tier3" && (
        <g>
          <polygon points="28,8 46,18 46,38 28,48 10,38 10,18" />
          <polygon points="28,16 39,22 39,34 28,40 17,34 17,22" />
          <circle cx="28" cy="28" r="3.5" />
        </g>
      )}

      {type === "tier4" && (
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          style={{ originX: "28px", originY: "28px" }}
        >
          <circle cx="28" cy="28" r="16" strokeDasharray="5 4" />
          <circle cx="28" cy="28" r="8" />
          <line x1="28" y1="10" x2="28" y2="46" strokeOpacity="0.45" />
          <line x1="10" y1="28" x2="46" y2="28" strokeOpacity="0.45" />
        </motion.g>
      )}
    </motion.svg>
  );
}

const initialState: ContactFormState = undefined;

// Isolated Step-4 submit component so `key={formKey}` cleanly resets useActionState
// whenever a user resets the wizard or selects a new pricing tier after submitting.
function WizardSubmitForm({
  composedSentence,
  pricingTier,
  extraNote,
  onExtraNoteChange,
  onClearTier,
  onReset,
  onSubmittedChange,
}: {
  composedSentence: string;
  pricingTier: SelectedPricingTier | null;
  extraNote: string;
  onExtraNoteChange: (value: string) => void;
  onClearTier: () => void;
  onReset: () => void;
  onSubmittedChange: (submitted: boolean) => void;
}) {
  const [state, formAction, pending] = useActionState(
    submitContactForm,
    initialState,
  );

  useEffect(() => {
    onSubmittedChange(Boolean(state?.success));
  }, [state?.success, onSubmittedChange]);

  const finalMessageValue = extraNote.trim()
    ? `${composedSentence}\n\nAdditional details:\n${extraNote.trim()}`.trim()
    : composedSentence || "Hi Ayodele, I'd like to discuss a software project.";

  if (state?.success) {
    return (
      <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-white/14 bg-[#0d0e11] p-8 text-white">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cinema-sage text-cinema-deep">
          <Check size={18} aria-hidden="true" />
        </span>
        <p className="font-geist text-[22px] font-medium">
          Brief received — thanks!
        </p>
        <p className="max-w-[44ch] text-[15px] leading-[1.6] text-white/75">
          I&apos;ll review your scope and reply directly within 24 hours with
          suggested next steps.
        </p>
        <button
          type="button"
          onClick={onReset}
          className="mt-2 inline-flex cursor-pointer items-center gap-1.5 font-mono-code text-[11px] tracking-[0.06em] text-cinema-mint uppercase hover:underline"
        >
          <RotateCcw size={12} aria-hidden="true" />
          <span>Send another brief</span>
        </button>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/14 bg-[#0d0e11] p-6 text-white tablet:p-7"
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
      {/* Actual submitted message payload */}
      <input type="hidden" name="message" value={finalMessageValue} />

      {pricingTier && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-cinema-sage/40 bg-cinema-sage/15 px-3.5 py-2.5 text-[13px] text-white">
          <span className="tabular-nums">
            Selected package: <strong>{pricingTier.name}</strong> (
            {pricingTier.price} · {pricingTier.timeline})
          </span>
          <button
            type="button"
            onClick={onClearTier}
            aria-label="Clear selected package"
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="name"
            className="font-mono-code text-[11px] tracking-[0.05em] text-white/75 uppercase"
          >
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Alex Rivera"
            className="rounded-lg border border-white/18 bg-white/[0.05] px-4 py-3 text-[15px] text-white placeholder:text-white/45 outline-none transition-colors focus:border-cinema-mint"
          />
          {state?.errors?.name?.[0] && (
            <p className="text-[13px] text-[#ff8aa1]">{state.errors.name[0]}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            className="font-mono-code text-[11px] tracking-[0.05em] text-white/75 uppercase"
          >
            Work email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="alex@company.com"
            className="rounded-lg border border-white/18 bg-white/[0.05] px-4 py-3 text-[15px] text-white placeholder:text-white/45 outline-none transition-colors focus:border-cinema-mint"
          />
          {state?.errors?.email?.[0] && (
            <p className="text-[13px] text-[#ff8aa1]">
              {state.errors.email[0]}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="wizard-extra-note"
          className="font-mono-code text-[11px] tracking-[0.05em] text-white/75 uppercase"
        >
          Project context or timeline (optional)
        </label>
        <textarea
          id="wizard-extra-note"
          rows={3}
          value={extraNote}
          onChange={(e) => onExtraNoteChange(e.target.value)}
          placeholder="Share any links, existing systems, or target launch date..."
          className="resize-none rounded-lg border border-white/18 bg-white/[0.05] px-4 py-3 text-[15px] text-white placeholder:text-white/45 outline-none transition-colors focus:border-cinema-mint"
        />
        {state?.errors?.message?.[0] && (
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

export function CinematicContact({
  contactEmail,
  socialLinks,
  resumeUrl,
}: {
  contactEmail: string | null;
  socialLinks: SocialLink[];
  resumeUrl: string | null;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [need, setNeed] = useState<WizardOption | null>(null);
  const [goal, setGoal] = useState<WizardOption | null>(null);
  const [budget, setBudget] = useState<WizardOption | null>(null);
  const [pricingTier, setPricingTier] = useState<SelectedPricingTier | null>(
    null,
  );
  const [extraNote, setExtraNote] = useState("");
  const [formKey, setFormKey] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Sync with PricingSection clicks: pre-fill scope, reset any prior success state, and jump to Step 4
  useEffect(() => {
    function onSelectTier(event: Event) {
      const detail = (event as CustomEvent<SelectedPricingTier>).detail;
      if (!detail?.name) return;
      setPricingTier(detail);
      setSubmitted(false);
      setFormKey((k) => k + 1);
      setStep(4);
    }
    window.addEventListener(PRICING_SELECT_EVENT, onSelectTier);
    return () => window.removeEventListener(PRICING_SELECT_EVENT, onSelectTier);
  }, []);

  const composedSentence = (() => {
    if (pricingTier && !need) {
      return `Hi Ayodele, I'm interested in the ${pricingTier.name} package (${pricingTier.price}, ${pricingTier.timeline}).`;
    }
    const parts: string[] = [];
    if (need) parts.push(`I need ${need.phrase}`);
    if (goal) parts.push(goal.phrase);
    if (budget) parts.push(budget.phrase);
    if (pricingTier) {
      parts.push(`scoped around ${pricingTier.name} (${pricingTier.price})`);
    }
    if (parts.length === 0) return "";
    return `Hi Ayodele, ${parts.join(" ")}.`;
  })();

  const cleanLinks = socialLinks.filter((s) => s.url && s.url !== "#");

  function resetWizard() {
    setStep(1);
    setNeed(null);
    setGoal(null);
    setBudget(null);
    setPricingTier(null);
    setExtraNote("");
    setSubmitted(false);
    setFormKey((k) => k + 1);
  }

  function handleBack() {
    if (step === 4 && pricingTier && !need && !goal && !budget) {
      setStep(1);
      return;
    }
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : 1));
  }

  return (
    <section
      id="contact"
      className="cinema-pale scroll-mt-24 border-t border-white/10 bg-[#14161c] text-white"
    >
      <div className="mx-auto max-w-[1640px] px-5 pt-20 pb-14 tablet:px-10 tablet:pt-28 desktop:px-12 desktop:pt-32 desktop:pb-16">
        <SectionRule
          tone="pale"
          dot
          left="Contact"
          right="Start a conversation"
        />

        <div className="grid grid-cols-1 items-start gap-12 desktop:grid-cols-12 desktop:gap-16">
          {/* LEFT COLUMN: Giant Headline + Animated Live Mad-Libs Message Preview */}
          <div className="desktop:col-span-5">
            <h2 className="font-geist text-[clamp(40px,5.2vw,78px)] leading-[1.02] font-normal tracking-[-0.04em] text-white text-balance">
              Let&apos;s build
              <br />
              what&apos;s next.
            </h2>

            <div className="mt-12 border-t border-white/14 pt-7">
              <p className="text-[13px] font-medium text-white/60">
                Your message to me
              </p>

              <p className="mt-4 font-geist text-[clamp(22px,2.2vw,30px)] leading-[1.35] font-normal tracking-[-0.025em] text-white/90">
                Hi Ayodele,{" "}
                {pricingTier && !need ? (
                  <motion.span
                    key={pricingTier.name}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline font-medium text-white underline decoration-white/35 decoration-dashed underline-offset-6 tabular-nums"
                  >
                    I&apos;m interested in {pricingTier.name} (
                    {pricingTier.price})
                  </motion.span>
                ) : (
                  <>
                    I need{" "}
                    {need ? (
                      <motion.span
                        key={need.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline font-medium text-white underline decoration-white/35 decoration-dashed underline-offset-6"
                      >
                        {need.phrase}
                      </motion.span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-block w-[160px] border-b border-dashed border-white/35 align-baseline tablet:w-[210px]"
                      />
                    )}
                    {goal ? (
                      <>
                        {" "}
                        <motion.span
                          key={goal.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="inline font-medium text-white underline decoration-white/35 decoration-dashed underline-offset-6"
                        >
                          {goal.phrase}
                        </motion.span>
                      </>
                    ) : step >= 2 ? (
                      <>
                        {" "}
                        <span
                          aria-hidden="true"
                          className="inline-block w-[130px] border-b border-dashed border-white/35 align-baseline"
                        />
                      </>
                    ) : null}
                    {budget ? (
                      <>
                        {" "}
                        <motion.span
                          key={budget.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="inline font-medium text-white underline decoration-white/35 decoration-dashed underline-offset-6 tabular-nums"
                        >
                          {budget.phrase}
                        </motion.span>
                      </>
                    ) : step >= 3 ? (
                      <>
                        {" "}
                        <span
                          aria-hidden="true"
                          className="inline-block w-[120px] border-b border-dashed border-white/35 align-baseline"
                        />
                      </>
                    ) : null}
                  </>
                )}
                .
              </p>

              {(need || goal || budget || pricingTier) && !submitted && (
                <button
                  type="button"
                  onClick={resetWizard}
                  className="mt-6 inline-flex cursor-pointer items-center gap-1.5 font-mono-code text-[11px] tracking-[0.05em] text-white/60 uppercase transition-colors hover:text-white"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>Reset answers</span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: 4-Segment Progress Bar + Animated Wireframe Option Cards / Final Send */}
          <div className="desktop:col-span-7">
            {/* Clickable 4-segment animated progress track */}
            <div
              className="grid grid-cols-4 gap-2.5"
              aria-label={`Step ${step} of 4`}
            >
              {([1, 2, 3, 4] as const).map((seg) => {
                const canJump = !submitted && seg <= step;
                return (
                  <button
                    key={seg}
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && setStep(seg)}
                    aria-label={`Go to step ${seg}`}
                    className={cn(
                      "h-[3px] w-full overflow-hidden rounded-full bg-white/15",
                      canJump ? "cursor-pointer" : "cursor-default",
                    )}
                  >
                    <motion.div
                      className="h-full bg-cinema-sage"
                      initial={false}
                      animate={{ width: step >= seg ? "100%" : "0%" }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Step header & back button */}
            <div className="mt-7 flex items-center justify-between gap-4">
              <p className="text-[13px] font-medium text-white/65 tabular-nums">
                {step <= 3 ? `Question ${step} of 3` : "Final step · Send brief"}
              </p>
              {step > 1 && !submitted && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-white/75 transition-colors hover:text-white"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>
                    {step === 4 && pricingTier && !need
                      ? "Customize via questions"
                      : "Back"}
                  </span>
                </button>
              )}
            </div>

            {/* Animated step panel */}
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="wizard-step-1"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2"
                >
                  <h3 className="font-geist text-[clamp(24px,2.4vw,34px)] leading-[1.15] font-medium tracking-[-0.03em] text-white">
                    What do you need?
                  </h3>
                  <div className="mt-6 grid grid-cols-2 gap-2.5 tablet:gap-3.5">
                    {STEP_1_OPTIONS.map((option, idx) => (
                      <WizardCard
                        key={option.id}
                        option={option}
                        index={idx}
                        selected={need?.id === option.id}
                        onSelect={() => {
                          setNeed(option);
                          setStep(2);
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="wizard-step-2"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2"
                >
                  <h3 className="font-geist text-[clamp(24px,2.4vw,34px)] leading-[1.15] font-medium tracking-[-0.03em] text-white">
                    What&apos;s the primary goal?
                  </h3>
                  <div className="mt-6 grid grid-cols-2 gap-2.5 tablet:gap-3.5">
                    {STEP_2_OPTIONS.map((option, idx) => (
                      <WizardCard
                        key={option.id}
                        option={option}
                        index={idx}
                        selected={goal?.id === option.id}
                        onSelect={() => {
                          setGoal(option);
                          setStep(3);
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="wizard-step-3"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2"
                >
                  <h3 className="font-geist text-[clamp(24px,2.4vw,34px)] leading-[1.15] font-medium tracking-[-0.03em] text-white">
                    What&apos;s your estimated budget?
                  </h3>
                  <div className="mt-6 grid grid-cols-2 gap-2.5 tablet:gap-3.5">
                    {STEP_3_OPTIONS.map((option, idx) => (
                      <WizardCard
                        key={option.id}
                        option={option}
                        index={idx}
                        selected={budget?.id === option.id}
                        onSelect={() => {
                          setBudget(option);
                          setStep(4);
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="wizard-step-4"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2"
                >
                  <h3 className="font-geist text-[clamp(24px,2.4vw,34px)] leading-[1.15] font-medium tracking-[-0.03em] text-white">
                    Where should I reply?
                  </h3>

                  <WizardSubmitForm
                    key={formKey}
                    composedSentence={composedSentence}
                    pricingTier={pricingTier}
                    extraNote={extraNote}
                    onExtraNoteChange={setExtraNote}
                    onClearTier={() => {
                      setPricingTier(null);
                      if (!need) setStep(1);
                    }}
                    onReset={resetWizard}
                    onSubmittedChange={setSubmitted}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom direct utility link bar */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-white/14 pt-6 font-mono-code text-[12px] font-semibold tracking-[0.05em] text-white/85 uppercase">
          <div className="flex flex-wrap items-center gap-6">
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-1 underline hover:text-white"
              >
                <span>{contactEmail}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            )}
            {cleanLinks.map((link) => (
              <a
                key={link.platform}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-white"
              >
                <span>{link.platform}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline hover:text-white"
            >
              <span>WHATSAPP</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-white"
              >
                <span>RÉSUMÉ</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            )}
          </div>
          <span className="text-white/55">TYPICALLY RESPONDS WITHIN 24H</span>
        </div>
      </div>
    </section>
  );
}

function WizardCard({
  option,
  index,
  selected,
  onSelect,
}: {
  option: WizardOption;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.045,
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      className={cn(
        "group flex min-h-[126px] cursor-pointer flex-col items-start justify-between rounded-[12px] border p-4 text-left transition-colors duration-200 tablet:min-h-[152px] tablet:p-6",
        selected
          ? "border-cinema-sage bg-cinema-sage text-cinema-deep"
          : "border-white/10 bg-white/[0.045] text-white hover:border-white/24 hover:bg-white/[0.085]",
      )}
    >
      <div className={selected ? "text-cinema-deep" : "text-cinema-sage"}>
        <WireframeGlyph type={option.glyph} />
      </div>
      <span className="font-geist text-[15px] leading-[1.25] font-medium tracking-[-0.02em] tabular-nums tablet:text-[17px]">
        {option.label}
      </span>
    </motion.button>
  );
}
