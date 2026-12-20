import React from "react";
import { X } from "lucide-react";
import { WFC_BUSINESS } from "../lib/constants";

export type LegalDocType = "privacy" | "terms" | "cookies" | null;

interface LegalModalProps {
  doc: LegalDocType;
  onClose: () => void;
}

const LEGAL_CONTENT: Record<Exclude<LegalDocType, null>, { title: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "Information We Collect",
        body: "When you book a Free Trial Pass via the website form or AI Concierge, we collect your name, phone or WhatsApp number, optional email address, preferred program, and visit time solely so Warriors Fitness Club reception can prepare your session.",
      },
      {
        heading: "How Your Data Is Stored",
        body: "Trial pass records are saved locally in your browser storage for instant access and forwarded to our private Google Sheets desk tracker. We do not sell, rent, or trade member contact details to third parties.",
      },
      {
        heading: "Your Privacy Rights",
        body: `To update or remove your trial booking record, contact Warriors Fitness Club reception directly at ${WFC_BUSINESS.phoneDisplay} or visit ${WFC_BUSINESS.fullAddress}.`,
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      {
        heading: "Club Hours & Access",
        body: "Warriors Fitness Club operates 24 hours a day, 7 days a week (Sunday through Saturday). Dedicated female-only training hours are strictly observed daily from 10:00 AM to 2:00 PM. Entry is controlled through our smart biometric turnstile gate.",
      },
      {
        heading: "Facility Conduct & Safety",
        body: "Members and trial guests must wear clean indoor athletic footwear, use towels on benches, re-rack weights after use, and follow trainer instructions around powerlifting platforms and LifeFitness commercial machines.",
      },
      {
        heading: "Trial Pass Eligibility",
        body: "Free Trial Passes are valid for first-time guests residing in Islamabad/Rawalpindi and must be presented at reception on the Second Floor, Shahzaib Arcade, G-10 Markaz.",
      },
    ],
  },
  cookies: {
    title: "Cookie & Refund Policy",
    sections: [
      {
        heading: "Essential Local Storage & Cookies",
        body: "This Progressive Web App uses essential browser storage to cache offline assets, retain your confirmed trial pass, and store your privacy preferences. Optional analytics and personalization preferences can be adjusted anytime via Privacy Settings.",
      },
      {
        heading: "Membership Fee & Refund Terms",
        body: `Membership packages and personal training plans are non-transferable and non-refundable once biometric access has been activated, except in verified medical or relocation emergencies reviewed at reception. For fee inquiries or freezes, message ${WFC_BUSINESS.phoneDisplay} on WhatsApp.`,
      },
    ],
  },
};

export const LegalModal: React.FC<LegalModalProps> = ({ doc, onClose }) => {
  if (!doc) return null;
  const content = LEGAL_CONTENT[doc];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="liquid-glass max-h-[82dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <h2 id="legal-modal-title" className="font-display text-2xl font-bold uppercase text-[#F8FAFC]">
            {content.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal modal"
            className="spring-press inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#CBD5E1]">
          {content.sections.map((sec) => (
            <div key={sec.heading}>
              <h3 className="font-semibold text-[#F8FAFC]">{sec.heading}</h3>
              <p className="mt-1.5">{sec.body}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="spring-press mt-6 min-h-[44px] w-full rounded-xl bg-white/10 text-sm font-semibold text-[#F8FAFC] hover:bg-white/16 cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
};
