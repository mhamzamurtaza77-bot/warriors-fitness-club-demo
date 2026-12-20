import React, { useState } from "react";
import { Shield, X } from "lucide-react";
import type { ConsentPreferences } from "../lib/types";

interface CookieConsentProps {
  bannerVisible: boolean;
  settingsOpen: boolean;
  initialPrefs: ConsentPreferences | null;
  onSave: (prefs: ConsentPreferences) => void;
  onOpenSettings: () => void;
  onCloseSettings: () => void;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({
  bannerVisible,
  settingsOpen,
  initialPrefs,
  onSave,
  onOpenSettings,
  onCloseSettings,
}) => {
  const [analytics, setAnalytics] = useState(initialPrefs?.analytics ?? true);
  const [personalization, setPersonalization] = useState(initialPrefs?.personalization ?? true);

  const acceptAll = () => {
    onSave({
      essential: true,
      analytics: true,
      personalization: true,
      decidedAt: new Date().toISOString(),
    });
  };

  const essentialOnly = () => {
    onSave({
      essential: true,
      analytics: false,
      personalization: false,
      decidedAt: new Date().toISOString(),
    });
  };

  const saveCustom = () => {
    onSave({
      essential: true,
      analytics,
      personalization,
      decidedAt: new Date().toISOString(),
    });
    onCloseSettings();
  };

  return (
    <>
      {/* Bottom-left Liquid Glass Cookie Consent Popup */}
      {bannerVisible && !settingsOpen && (
        <aside
          aria-label="Cookie and privacy consent"
          className="liquid-glass-strong fixed left-4 z-30 w-[330px] max-w-[calc(100vw-6.5rem)] rounded-2xl p-4"
          style={{ bottom: "calc(5.25rem + env(safe-area-inset-bottom))" }}
        >
          <div className="flex items-start gap-2.5">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">Privacy & Cookies</p>
              <p className="mt-1 text-xs text-[#CBD5E1] leading-relaxed">
                We store trial booking passes locally so your experience works offline. Choose how we use optional cookies.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={acceptAll}
              className="spring-press min-h-[38px] flex-1 rounded-lg bg-[#DC2626] px-3 text-xs font-semibold text-white hover:bg-[#EF4444] whitespace-nowrap cursor-pointer"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={essentialOnly}
              className="spring-press min-h-[38px] flex-1 rounded-lg border border-white/15 bg-white/8 px-3 text-xs font-medium text-[#F8FAFC] hover:bg-white/14 whitespace-nowrap cursor-pointer"
            >
              Essential Only
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="mt-2.5 w-full text-center text-[11px] font-medium text-[#94A3B8] underline underline-offset-4 hover:text-[#F8FAFC] cursor-pointer"
          >
            Privacy Settings
          </button>
        </aside>
      )}

      {/* Privacy & Cookie Preferences Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-settings-title"
          onClick={onCloseSettings}
        >
          <div
            className="liquid-glass w-full max-w-md rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 id="cookie-settings-title" className="font-display text-2xl font-bold uppercase text-[#F8FAFC]">
                  Privacy & Cookie Preferences
                </h2>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Manage local storage and optional preferences
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseSettings}
                aria-label="Close privacy preferences"
                className="spring-press inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#07080C]/55 p-4">
                <div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">Essential Storage</p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Required for offline PWA caching, trial pass saving, and owner PIN state.
                  </p>
                </div>
                <span className="shrink-0 text-xs font-mono-data text-[#86EFAC]">Always On</span>
              </div>

              <label className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#07080C]/55 p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">Performance Insights</p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Helps improve trial booking speed and dashboard reliability.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#DC2626] cursor-pointer"
                />
              </label>

              <label className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#07080C]/55 p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">Saved Preferences</p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Remembers your preferred program and visit time slot on this device.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={personalization}
                  onChange={(e) => setPersonalization(e.target.checked)}
                  className="mt-1 h-5 w-5 accent-[#DC2626] cursor-pointer"
                />
              </label>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={essentialOnly}
                className="spring-press min-h-[44px] flex-1 rounded-xl border border-white/15 bg-white/8 text-xs font-semibold text-[#F8FAFC] hover:bg-white/14 cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={saveCustom}
                className="spring-press min-h-[44px] flex-1 rounded-xl bg-[#DC2626] text-xs font-semibold text-white hover:bg-[#EF4444] cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
