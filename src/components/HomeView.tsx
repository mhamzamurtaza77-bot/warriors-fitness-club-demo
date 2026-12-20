import React, { useState } from "react";
import {
  ArrowRight,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { WFC_BUSINESS, WFC_FACILITIES, WFC_IMAGES } from "../lib/constants";
import type { LegalDocType } from "./LegalModal";

interface HomeViewProps {
  onOpenFacilities: () => void;
  onBookTrial: (goal?: string) => void;
  onOpenLegal: (doc: Exclude<LegalDocType, null>) => void;
  onOpenCookieSettings: () => void;
  onOpenQR: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onOpenFacilities,
  onBookTrial,
  onOpenLegal,
  onOpenCookieSettings,
  onOpenQR,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="animate-view-in mx-auto max-w-[1280px] space-y-6 px-4 pt-20 pb-28 sm:px-6">
      {/* Main Apple visionOS Hero Glass Panel */}
      <section className="liquid-glass overflow-hidden rounded-[2rem]">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Brand Lockup & Core Actions */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div>
              <div className="flex items-center gap-4">
                <img
                  src={WFC_IMAGES.logo}
                  width={80}
                  height={80}
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.src = WFC_IMAGES.logoFallback;
                  }}
                  alt="Warriors Fitness Club red Spartan emblem"
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl object-cover border border-[#EF4444]/45 shadow-[0_12px_32px_-8px_rgba(220,38,38,0.55)]"
                />
                <div>
                  <p className="text-xs font-medium text-[#FCA5A5]">
                    G-10 Markaz, Islamabad
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono-data text-xs font-medium text-[#F8FAFC]">
                    <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {WFC_BUSINESS.rating} ({WFC_BUSINESS.reviewCount} Google Reviews)
                  </p>
                </div>
              </div>

              <h1
                className="mt-6 font-display font-bold uppercase tracking-[0.01em] text-[#F8FAFC] leading-[0.95]"
                style={{ fontSize: "clamp(2.4rem, 5.2vw, 4.1rem)" }}
              >
                Open 24 Hours.
                <br />
                <span className="text-[#EF4444]">7 Days a Week.</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm sm:text-base text-[#E2E8F0]/90 leading-relaxed">
                {WFC_BUSINESS.fullAddress}. Featuring Smart Biometric Turnstile entry, LifeFitness commercial cardio, a full powerlifting floor, and dedicated female timings from 10:00 AM to 2:00 PM daily.
              </p>
            </div>

            <div className="mt-7 space-y-3">
              <button
                type="button"
                onClick={() => onBookTrial("Standard Membership")}
                className="spring-press inline-flex min-h-[50px] w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] px-7 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(220,38,38,0.75),inset_0_1px_1px_rgba(255,255,255,0.4)] hover:brightness-110 cursor-pointer"
              >
                <span>Claim Free Trial Pass</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href="tel:+923115656592"
                  className="spring-press liquid-glass-inset inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-medium text-[#F8FAFC] hover:bg-white/12 whitespace-nowrap"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
                  <span className="font-mono-data">0311-5656592</span>
                </a>
                <a
                  href="https://wa.me/923115656592?text=Assalam-o-Alaikum%20Warriors%20Fitness%20Club%2C%20I%20want%20to%20inquire%20about%20membership%20and%20a%20Free%20Trial%20in%20G-10%20Markaz."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="spring-press liquid-glass-inset inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-medium text-[#F8FAFC] hover:bg-white/12 whitespace-nowrap"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Warriors+fitness+club+second+floor+Shahzaib+arcade+G-10+Markaz+G+10+Markaz+G-10+Islamabad+44090+Pakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="spring-press liquid-glass-inset inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-center text-xs font-medium leading-snug text-[#F8FAFC] hover:bg-white/12"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
                  <span>Second Floor, Shahzaib Arcade, G-10 Markaz</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Crisp High-Contrast Facility Frame */}
          <div className="relative min-h-[260px] overflow-hidden p-4 pt-0 lg:col-span-6 lg:p-5 lg:pl-0">
            <div className="relative h-full min-h-[240px] w-full overflow-hidden rounded-[1.5rem] border border-white/18 shadow-2xl">
              {!heroImgFailed ? (
                <img
                  src={WFC_IMAGES.cardio}
                  width={1024}
                  height={768}
                  decoding="async"
                  alt="Warriors Fitness Club LifeFitness cardio deck and modern facility"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover object-center brightness-110 contrast-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1A1216]">
                  <span className="font-display text-2xl font-bold uppercase text-white">
                    Warriors Fitness Club
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5">
                <p className="font-mono-data text-xs text-[#FDE68A]">
                  Plus Code: {WFC_BUSINESS.plusCode}
                </p>
                <p className="mt-1 font-display text-xl font-bold uppercase text-white">
                  LifeFitness Cardio · Powerlifting · Biometric Entry
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Schedule & Access Glass Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="liquid-glass flex items-start gap-3.5 rounded-3xl p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EF4444]/18 border border-[#EF4444]/35">
            <Clock className="h-5 w-5 text-[#FCA5A5]" />
          </div>
          <div>
            <p className="text-xs text-[#CBD5E1]">Operating Hours</p>
            <p className="mt-0.5 font-mono-data text-base font-semibold text-[#F8FAFC]">
              Open 24 Hours
            </p>
            <p className="mt-0.5 text-xs text-[#E2E8F0]/80">
              Sunday through Saturday (7 Days)
            </p>
          </div>
        </div>

        <div className="liquid-glass flex items-start gap-3.5 rounded-3xl p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F59E0B]/18 border border-[#F59E0B]/35">
            <ShieldCheck className="h-5 w-5 text-[#FCD34D]" />
          </div>
          <div>
            <p className="text-xs text-[#CBD5E1]">Dedicated Female Slot</p>
            <p className="mt-0.5 font-mono-data text-base font-semibold text-[#F8FAFC]">
              10:00 AM – 2:00 PM
            </p>
            <p className="mt-0.5 text-xs text-[#E2E8F0]/80">
              Daily private access · Biometric Gate
            </p>
          </div>
        </div>

        <div className="liquid-glass flex items-start gap-3.5 rounded-3xl p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#22C55E]/16 border border-[#22C55E]/30">
            <Phone className="h-5 w-5 text-[#86EFAC]" />
          </div>
          <div>
            <p className="text-xs text-[#CBD5E1]">Direct Desk & WhatsApp</p>
            <p className="mt-0.5 font-mono-data text-base font-semibold text-[#F8FAFC]">
              {WFC_BUSINESS.phoneLocal}
            </p>
            <p className="mt-0.5 text-xs text-[#E2E8F0]/80">
              Shahzaib Arcade, 2nd Floor, G-10
            </p>
          </div>
        </div>
      </section>

      {/* Facility Preview Cards + Verified Review */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="liquid-glass rounded-[1.75rem] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#F8FAFC]">
              Training Zones
            </h2>
            <button
              type="button"
              onClick={onOpenFacilities}
              className="spring-press inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/16 bg-white/8 px-3.5 text-xs font-semibold text-[#F8FAFC] hover:bg-white/16 cursor-pointer"
            >
              View All 4
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {WFC_FACILITIES.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={onOpenFacilities}
                className="spring-press group overflow-hidden rounded-2xl border border-white/14 bg-white/[0.04] text-left cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={zone.image}
                    width={400}
                    height={300}
                    loading="lazy"
                    decoding="async"
                    alt={zone.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover brightness-110 contrast-105 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="truncate px-2.5 py-2 text-[11px] font-semibold text-[#F8FAFC]">
                  {zone.badge}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Verified Google Member Review */}
        <div className="liquid-glass flex flex-col justify-between rounded-[1.75rem] p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
              ))}
              <span className="ml-2 font-mono-data text-xs text-[#E2E8F0]">
                {WFC_BUSINESS.rating} ★ ({WFC_BUSINESS.reviewCount} Reviews)
              </span>
            </div>
            <blockquote className="mt-3 text-sm sm:text-[15px] font-medium text-[#F8FAFC] leading-relaxed">
              &ldquo;{WFC_BUSINESS.verifiedReview.quote}&rdquo;
            </blockquote>
          </div>

          <p className="mt-4 border-t border-white/12 pt-3 text-xs text-[#CBD5E1]">
            <span className="font-semibold text-[#F8FAFC]">
              {WFC_BUSINESS.verifiedReview.author}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{WFC_BUSINESS.verifiedReview.role}</span>
          </p>
        </div>
      </section>

      {/* Quiet Legal & Desk Footer Links */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-[#CBD5E1]/75">
        <p>© {new Date().getFullYear()} Warriors Fitness Club — G-10 Markaz, Islamabad</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={onOpenQR} className="hover:text-white cursor-pointer">
            Reception QR
          </button>
          <button type="button" onClick={() => onOpenLegal("privacy")} className="hover:text-white cursor-pointer">
            Privacy Policy
          </button>
          <button type="button" onClick={() => onOpenLegal("terms")} className="hover:text-white cursor-pointer">
            Terms of Service
          </button>
          <button type="button" onClick={() => onOpenLegal("cookies")} className="hover:text-white cursor-pointer">
            Cookie & Refund
          </button>
          <button type="button" onClick={onOpenCookieSettings} className="hover:text-white cursor-pointer">
            Privacy Settings
          </button>
        </div>
      </footer>
    </div>
  );
};
