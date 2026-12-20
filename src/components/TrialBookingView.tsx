import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { WFC_BUSINESS, WFC_GOALS, WFC_TIME_SLOTS } from "../lib/constants";
import { buildMemberConfirmationWhatsAppLink } from "../lib/leadsStorage";
import type { TrialLead } from "../lib/types";

export interface DemoTrialState {
  name: string;
  phone: string;
  goal: string;
  activeField: "name" | "phone" | "goal" | "done";
  showConfirmed: boolean;
}

interface TrialBookingViewProps {
  preselectedGoal: string;
  demoTrialState?: DemoTrialState | null;
  onCreateLead: (payload: {
    name: string;
    phone: string;
    email?: string;
    goal: string;
    time: string;
    source: string;
  }) => Promise<TrialLead>;
}

export const TrialBookingView: React.FC<TrialBookingViewProps> = ({
  preselectedGoal,
  demoTrialState = null,
  onCreateLead,
}) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState<string>(preselectedGoal || WFC_GOALS[0]);
  const [time, setTime] = useState<string>(WFC_TIME_SLOTS[3]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedPass, setConfirmedPass] = useState<TrialLead | null>(null);

  useEffect(() => {
    if (preselectedGoal) {
      setGoal(preselectedGoal);
      if (preselectedGoal === "Female Morning Slot") {
        setTime(WFC_TIME_SLOTS[1]);
      }
    }
  }, [preselectedGoal]);

  const handleGoalChange = (nextGoal: string) => {
    setGoal(nextGoal);
    if (nextGoal === "Female Morning Slot") {
      setTime(WFC_TIME_SLOTS[1]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, "");

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (digitsOnly.length < 9) {
      setError("Please enter a valid phone or WhatsApp number (e.g., 0311-5656592).");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address or leave it blank.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateLead({
        name: trimmedName,
        phone: trimmedPhone,
        email: email.trim() || undefined,
        goal,
        time,
        source: "Trial Form",
      });
      setConfirmedPass(created);
      setName("");
      setPhone("");
      setEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  const isDemoActive = Boolean(demoTrialState);
  const displayedName = isDemoActive ? demoTrialState!.name : name;
  const displayedPhone = isDemoActive ? demoTrialState!.phone : phone;
  const displayedGoal = isDemoActive ? demoTrialState!.goal : goal;
  const displayedPass: TrialLead | null =
    isDemoActive && demoTrialState!.showConfirmed
      ? {
          id: "wfc-demo-preview-pass",
          name: demoTrialState!.name || "Zainab Malik",
          phone: demoTrialState!.phone || "0300-1234567",
          goal: demoTrialState!.goal || "Personal Training",
          time: WFC_TIME_SLOTS[1],
          source: "Demo Preview",
          status: "New",
          createdAt: new Date().toISOString(),
        }
      : confirmedPass;

  return (
    <div className="animate-view-in mx-auto max-w-[1280px] px-4 pt-20 pb-28 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="liquid-glass rounded-[2rem] p-6 sm:p-8 lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#FCA5A5]">Free Trial Pass</p>
            <h1
              className="mt-1 font-display font-bold uppercase tracking-[0.01em] text-[#F8FAFC] leading-[0.98]"
              style={{ fontSize: "clamp(2rem, 4.2vw, 3.2rem)" }}
            >
              Visit WFC Free.
            </h1>
            <p className="mt-3 text-sm text-[#E2E8F0]/90 leading-relaxed">
              Book your complimentary pass and step straight through our Smart Biometric Turnstile at Shahzaib Arcade. Open 24 hours a day, 7 days a week (Sunday – Saturday).
            </p>
          </div>

          <div className="space-y-2.5">
            <a
              href={WFC_BUSINESS.phoneTel}
              className="spring-press liquid-glass-inset flex min-h-[48px] items-center gap-3 rounded-2xl px-4 text-sm font-medium text-[#F8FAFC] hover:bg-white/12"
            >
              <Phone className="h-4 w-4 text-[#EF4444]" />
              <span className="font-mono-data">{WFC_BUSINESS.phoneDisplay}</span>
            </a>
            <a
              href={WFC_BUSINESS.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-press liquid-glass-inset flex min-h-[48px] items-center gap-3 rounded-2xl px-4 text-sm font-medium text-[#F8FAFC] hover:bg-white/12"
            >
              <MessageCircle className="h-4 w-4 text-[#4ADE80]" />
              <span>Chat on WhatsApp ({WFC_BUSINESS.phoneLocal})</span>
            </a>
            <a
              href={WFC_BUSINESS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-press liquid-glass-inset flex min-h-[48px] items-center gap-3 rounded-2xl px-4 text-sm font-medium text-[#F8FAFC] hover:bg-white/12"
            >
              <MapPin className="h-4 w-4 text-[#FBBF24]" />
              <span>Google Maps Directions ({WFC_BUSINESS.plusCode})</span>
            </a>
          </div>

          <div className="border-t border-white/12 pt-4 text-xs text-[#CBD5E1] space-y-1">
            <p className="font-semibold text-[#F8FAFC]">{WFC_BUSINESS.addressLine1}</p>
            <p>{WFC_BUSINESS.addressLine2}</p>
            <p className="pt-1 font-mono-data text-[#FDE68A]">
              Female Slot: {WFC_BUSINESS.femaleTimings}
            </p>
          </div>
        </div>

        <div className="liquid-glass rounded-[2rem] p-6 sm:p-8 lg:col-span-7">
          {displayedPass ? (
            <div className="animate-view-in space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-white/14 pb-5">
                <div>
                  <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-[#86EFAC]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Confirmed Digital Trial Pass</span>
                    {isDemoActive && (
                      <span className="rounded-full border border-[#F59E0B]/45 bg-[#D97706]/25 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#FDE68A]">
                        Simulated Preview
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-3xl font-bold uppercase text-[#F8FAFC]">
                    {displayedPass.name}
                  </h2>
                  <p className="mt-1 font-mono-data text-xs text-[#CBD5E1]">
                    Pass ID: {displayedPass.id.slice(-8).toUpperCase()}
                  </p>
                </div>
                <ShieldCheck className="h-8 w-8 shrink-0 text-[#EF4444]" />
              </div>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div className="liquid-glass-inset rounded-2xl p-4">
                  <dt className="text-xs text-[#CBD5E1]">Phone / WhatsApp</dt>
                  <dd className="mt-1 font-mono-data text-[#F8FAFC]">{displayedPass.phone}</dd>
                </div>
                <div className="liquid-glass-inset rounded-2xl p-4">
                  <dt className="text-xs text-[#CBD5E1]">Program</dt>
                  <dd className="mt-1 font-medium text-[#F8FAFC]">{displayedPass.goal}</dd>
                </div>
                <div className="liquid-glass-inset rounded-2xl p-4">
                  <dt className="text-xs text-[#CBD5E1]">Preferred Time</dt>
                  <dd className="mt-1 font-medium text-[#F8FAFC]">{displayedPass.time}</dd>
                </div>
                <div className="liquid-glass-inset rounded-2xl p-4">
                  <dt className="text-xs text-[#CBD5E1]">Location</dt>
                  <dd className="mt-1 font-medium text-[#F8FAFC]">Shahzaib Arcade, 2nd Floor, G-10</dd>
                </div>
              </dl>

              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={buildMemberConfirmationWhatsAppLink(displayedPass)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="spring-press inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#16A34A] px-5 text-sm font-semibold text-white hover:bg-[#15803D]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Confirm on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmedPass(null)}
                  className="spring-press liquid-glass-inset inline-flex min-h-[48px] items-center justify-center rounded-2xl px-5 text-sm font-medium text-[#F8FAFC] hover:bg-white/14 cursor-pointer"
                >
                  Book Another Pass
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#F8FAFC]">
                  Reserve Your Free Session
                </h2>
                {isDemoActive && (
                  <span className="rounded-full border border-[#EF4444]/40 bg-[#DC2626]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FECACA]">
                    Live Demo Typing
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="trial-name" className="mb-1.5 block text-xs font-medium text-[#E2E8F0]">
                    Full Name *
                  </label>
                  <input
                    id="trial-name"
                    type="text"
                    required
                    value={displayedName}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Ali Hassan"
                    className={`liquid-glass-inset min-h-[48px] w-full rounded-2xl px-4 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#EF4444] focus:outline-none transition-shadow ${
                      demoTrialState?.activeField === "name"
                        ? "border-[#EF4444] ring-2 ring-[#EF4444]/40"
                        : ""
                    }`}
                  />
                </div>
                <div>
                  <label htmlFor="trial-phone" className="mb-1.5 block text-xs font-medium text-[#E2E8F0]">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="trial-phone"
                    type="tel"
                    required
                    value={displayedPhone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0311-5656592"
                    className={`liquid-glass-inset min-h-[48px] w-full rounded-2xl px-4 font-mono-data text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#EF4444] focus:outline-none transition-shadow ${
                      demoTrialState?.activeField === "phone"
                        ? "border-[#EF4444] ring-2 ring-[#EF4444]/40"
                        : ""
                    }`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="trial-email" className="mb-1.5 block text-xs font-medium text-[#E2E8F0]">
                  Email Address (Optional)
                </label>
                <input
                  id="trial-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="liquid-glass-inset min-h-[48px] w-full rounded-2xl px-4 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#EF4444] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="trial-goal" className="mb-1.5 block text-xs font-medium text-[#E2E8F0]">
                    Goal / Program
                  </label>
                  <select
                    id="trial-goal"
                    value={displayedGoal}
                    onChange={(e) => handleGoalChange(e.target.value)}
                    className={`liquid-glass-inset min-h-[48px] w-full rounded-2xl px-4 text-sm text-[#F8FAFC] focus:border-[#EF4444] focus:outline-none transition-shadow ${
                      demoTrialState?.activeField === "goal"
                        ? "border-[#EF4444] ring-2 ring-[#EF4444]/40"
                        : ""
                    }`}
                  >
                    {WFC_GOALS.map((g) => (
                      <option key={g} value={g} className="bg-[#120C10] text-[#F8FAFC]">
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="trial-time" className="mb-1.5 block text-xs font-medium text-[#E2E8F0]">
                    Preferred Time
                  </label>
                  <select
                    id="trial-time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="liquid-glass-inset min-h-[48px] w-full rounded-2xl px-4 text-sm text-[#F8FAFC] focus:border-[#EF4444] focus:outline-none"
                  >
                    {WFC_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot} className="bg-[#120C10] text-[#F8FAFC]">
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-2xl border border-[#EF4444]/40 bg-[#DC2626]/20 px-4 py-2.5 text-sm text-[#FECACA]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="spring-press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] px-6 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(220,38,38,0.75),inset_0_1px_1px_rgba(255,255,255,0.4)] hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Issuing Trial Pass...</span>
                  </>
                ) : (
                  <span>Claim Free Trial Pass</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
