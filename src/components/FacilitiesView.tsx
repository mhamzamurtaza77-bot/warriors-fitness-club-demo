import React, { useState } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { WFC_BUSINESS, WFC_FACILITIES } from "../lib/constants";

interface FacilitiesViewProps {
  onBookTrial: (goal: string) => void;
}

const GOAL_BY_ZONE: Record<string, string> = {
  "biometric-gate": "Standard Membership",
  "lifefitness-cardio": "Standard Membership",
  "strength-powerlifting": "Personal Training",
  "studio-calisthenics": "Zumba & Aerobics",
};

export const FacilitiesView: React.FC<FacilitiesViewProps> = ({ onBookTrial }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="animate-view-in mx-auto max-w-[1280px] space-y-6 px-4 pt-20 pb-28 sm:px-6">
      <div className="liquid-glass rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#FCA5A5]">
              G-10 Markaz · Second Floor, Shahzaib Arcade
            </p>
            <h1
              className="mt-1 font-display font-bold uppercase tracking-[0.01em] text-[#F8FAFC] leading-[0.98]"
              style={{ fontSize: "clamp(2rem, 4.4vw, 3.25rem)" }}
            >
              Club Facilities & Equipment
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#E2E8F0]">
            <ShieldCheck className="h-4 w-4 text-[#FCD34D]" />
            <span>{WFC_BUSINESS.hoursShort} · Female {WFC_BUSINESS.femaleTimings}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {WFC_FACILITIES.map((zone, idx) => (
          <article
            key={zone.id}
            className="liquid-glass group flex flex-col overflow-hidden rounded-[1.85rem] p-3.5"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.35rem] border border-white/16">
              {!failedImages[zone.id] ? (
                <img
                  src={zone.image}
                  width={1024}
                  height={640}
                  loading={idx > 0 ? "lazy" : "eager"}
                  decoding="async"
                  alt={zone.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [zone.id]: true }))}
                  className="h-full w-full object-cover object-center brightness-110 contrast-105 transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#181116]">
                  <span className="font-display text-2xl font-bold uppercase text-white">
                    {zone.title}
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
              <div>
                <p className="font-mono-data text-xs text-[#FCA5A5]">
                  {zone.index}. {zone.highlights.join(" · ")}
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-[1.75rem] font-bold uppercase text-[#F8FAFC]">
                  {zone.title}
                </h2>
                <p className="mt-2 text-sm text-[#E2E8F0]/88 leading-relaxed">
                  {zone.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/12 pt-4">
                <button
                  type="button"
                  onClick={() => onBookTrial(GOAL_BY_ZONE[zone.id] || "Standard Membership")}
                  className="spring-press inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#DC2626]/22 border border-[#EF4444]/40 px-4 text-xs font-semibold text-white hover:bg-[#DC2626]/38 cursor-pointer"
                >
                  <span>Try this zone free</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs text-[#CBD5E1]/80">{zone.badge}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
