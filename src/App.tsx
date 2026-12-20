import { useCallback, useEffect, useRef, useState } from "react";
import { WifiOff } from "lucide-react";
import { Navbar } from "./components/Navbar";
import { BottomGlassDock, type AppTab } from "./components/BottomGlassDock";
import { HomeView } from "./components/HomeView";
import { FacilitiesView } from "./components/FacilitiesView";
import { TrialBookingView, type DemoTrialState } from "./components/TrialBookingView";
import { OwnerView } from "./components/OwnerView";
import { AIConcierge, type DemoChatState } from "./components/AIConcierge";
import { ReceptionQRModal } from "./components/ReceptionQRModal";
import { CookieConsent } from "./components/CookieConsentBanner";
import { LegalModal, type LegalDocType } from "./components/LegalModal";
import { IOSInstallModal } from "./components/IOSInstallModal";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import {
  loadConsent,
  loadLeads,
  saveConsent,
  saveLeads,
  submitTrialToGoogleSheet,
  updateLeadStatus,
} from "./lib/leadsStorage";
import type { ConsentPreferences, LeadStatus, TrialLead } from "./lib/types";

const SPEECH_START_MS = 14000;
const SPEECH_SAFETY_TIMEOUT_MS = 12000;
const SPEECH_END_TAIL_MS = 600;
const DEMO_TRIAL_NAME = "Zainab Malik";
const DEMO_TRIAL_PHONE = "0300-1234567";
const DEMO_TRIAL_GOAL = "Personal Training";
const DEMO_CHAT_QUESTION = "What are the female timings?";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [leads, setLeads] = useState<TrialLead[]>([]);
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [isTouring, setIsTouring] = useState(false);
  const [tourProgress, setTourProgress] = useState(0);
  const [demoTrialState, setDemoTrialState] = useState<DemoTrialState | null>(null);
  const [demoChatState, setDemoChatState] = useState<DemoChatState | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [preselectedGoal, setPreselectedGoal] = useState("Standard Membership");
  const [consent, setConsent] = useState<ConsentPreferences | null>(null);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);

  const tourRafRef = useRef<number | null>(null);
  const tourStartRef = useRef<number>(0);
  const tourActiveTabRef = useRef<AppTab>("home");
  const lastDemoTrialKeyRef = useRef<string>("");
  const lastDemoChatKeyRef = useRef<string>("");
  const tourSpeechEndedAtRef = useRef<number | null>(null);

  const isOnline = useOnlineStatus();

  useEffect(() => {
    setLeads(loadLeads());
    const storedConsent = loadConsent();
    setConsent(storedConsent);
    if (!storedConsent) {
      setBannerVisible(true);
    }
  }, []);

  const finishTourNaturally = useCallback(() => {
    if (tourRafRef.current !== null) {
      cancelAnimationFrame(tourRafRef.current);
      tourRafRef.current = null;
    }
    lastDemoTrialKeyRef.current = "";
    lastDemoChatKeyRef.current = "";
    tourSpeechEndedAtRef.current = null;
    setDemoTrialState(null);
    setDemoChatState(null);
    setIsTouring(false);
    setTourProgress(0);
    setActiveTab("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const stopTour = useCallback(() => {
    if (tourRafRef.current !== null) {
      cancelAnimationFrame(tourRafRef.current);
      tourRafRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    lastDemoTrialKeyRef.current = "";
    lastDemoChatKeyRef.current = "";
    tourSpeechEndedAtRef.current = null;
    setDemoTrialState(null);
    setDemoChatState(null);
    setIsTouring(false);
    setTourProgress(0);
  }, []);

  const handleDemoSpeechEnd = useCallback(() => {
    if (tourSpeechEndedAtRef.current === null) {
      tourSpeechEndedAtRef.current = performance.now();
    }
  }, []);

  const handleToggleTour = useCallback(() => {
    if (isTouring) {
      stopTour();
      return;
    }

    // Unlock browser autoplay audio inside the exact user click gesture
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.getVoices();
      const unlock = new SpeechSynthesisUtterance(" ");
      unlock.volume = 0;
      window.speechSynthesis.speak(unlock);
    }

    setQrModalOpen(false);
    setLegalDoc(null);
    setIosGuideOpen(false);
    setCookieSettingsOpen(false);
    setDemoTrialState(null);
    setDemoChatState(null);
    lastDemoTrialKeyRef.current = "";
    lastDemoChatKeyRef.current = "";
    tourSpeechEndedAtRef.current = null;
    tourStartRef.current = performance.now();
    tourActiveTabRef.current = "home";
    setActiveTab("home");
    window.scrollTo({ top: 0, behavior: "auto" });
    setTourProgress(0);
    setIsTouring(true);
  }, [isTouring, stopTour]);

  useEffect(() => {
    if (!isTouring) return;

    const handleUserClick = (event: PointerEvent) => {
      // Ignore the initial click that started the tour
      if (performance.now() - tourStartRef.current < 250) return;
      // Let Stop Demo button's own onClick handle toggling cleanly
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('[data-tour-toggle="true"]')) return;
      stopTour();
    };

    window.addEventListener("pointerdown", handleUserClick, { passive: true });

    const smoothScrollSegment = (localT: number, holdStart = 0.14, holdEnd = 0.88) => {
      const ratio =
        localT <= holdStart
          ? 0
          : localT >= holdEnd
          ? 1
          : (localT - holdStart) / (holdEnd - holdStart);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * ratio);
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      window.scrollTo(0, maxScroll * eased);
    };

    const tick = (now: number) => {
      const elapsed = now - tourStartRef.current;

      // In final speech phase, wait until utterance.onend fires (plus a brief pause)
      // or the 12-second safety timeout expires — never cancel active speech mid-sentence
      if (elapsed >= SPEECH_START_MS) {
        const speechElapsed = elapsed - SPEECH_START_MS;
        const speechFinishedGracefully =
          tourSpeechEndedAtRef.current !== null &&
          now - tourSpeechEndedAtRef.current >= SPEECH_END_TAIL_MS;
        const timedOut = speechElapsed >= SPEECH_SAFETY_TIMEOUT_MS;

        if (speechFinishedGracefully || timedOut) {
          finishTourNaturally();
          return;
        }
      }

      const estimatedTotal = SPEECH_START_MS + SPEECH_SAFETY_TIMEOUT_MS;
      setTourProgress(Math.min(0.99, elapsed / estimatedTotal));

      // Phase A1: 0s – 3.5s => Smoothly scroll Home
      if (elapsed < 3500) {
        if (tourActiveTabRef.current !== "home") {
          tourActiveTabRef.current = "home";
          setActiveTab("home");
          window.scrollTo({ top: 0, behavior: "auto" });
        } else {
          smoothScrollSegment(elapsed / 3500);
        }
      }
      // Phase A2: 3.5s – 6.5s => Switch to Facilities & scroll
      else if (elapsed < 6500) {
        if (tourActiveTabRef.current !== "facilities") {
          tourActiveTabRef.current = "facilities";
          setActiveTab("facilities");
          window.scrollTo({ top: 0, behavior: "auto" });
        } else {
          smoothScrollSegment((elapsed - 3500) / 3000);
        }
      }
      // Phase B: 6.5s – 10.2s => Free Trial auto-typing & simulated Confirmed Trial Pass
      else if (elapsed < 10200) {
        if (tourActiveTabRef.current !== "trial") {
          tourActiveTabRef.current = "trial";
          setActiveTab("trial");
          window.scrollTo({ top: 0, behavior: "auto" });
        }

        const t = elapsed - 6500;
        let nextTrial: DemoTrialState;
        if (t < 1000) {
          const count = Math.min(
            DEMO_TRIAL_NAME.length,
            Math.max(0, Math.floor((t / 900) * DEMO_TRIAL_NAME.length))
          );
          nextTrial = {
            name: DEMO_TRIAL_NAME.slice(0, count),
            phone: "",
            goal: "Standard Membership",
            activeField: "name",
            showConfirmed: false,
          };
        } else if (t < 2000) {
          const count = Math.min(
            DEMO_TRIAL_PHONE.length,
            Math.max(0, Math.floor(((t - 1000) / 900) * DEMO_TRIAL_PHONE.length))
          );
          nextTrial = {
            name: DEMO_TRIAL_NAME,
            phone: DEMO_TRIAL_PHONE.slice(0, count),
            goal: "Standard Membership",
            activeField: "phone",
            showConfirmed: false,
          };
        } else if (t < 2500) {
          nextTrial = {
            name: DEMO_TRIAL_NAME,
            phone: DEMO_TRIAL_PHONE,
            goal: DEMO_TRIAL_GOAL,
            activeField: "goal",
            showConfirmed: false,
          };
        } else {
          nextTrial = {
            name: DEMO_TRIAL_NAME,
            phone: DEMO_TRIAL_PHONE,
            goal: DEMO_TRIAL_GOAL,
            activeField: "done",
            showConfirmed: true,
          };
        }

        const key = `${nextTrial.name}|${nextTrial.phone}|${nextTrial.goal}|${nextTrial.activeField}|${nextTrial.showConfirmed}`;
        if (lastDemoTrialKeyRef.current !== key) {
          lastDemoTrialKeyRef.current = key;
          setDemoTrialState(nextTrial);
        }
      }
      // Phase C & D: 10.2s – 25.0s => Owner live graph/leads, then WFC Concierge opens & speaks at ~14s
      else {
        if (lastDemoTrialKeyRef.current !== "") {
          lastDemoTrialKeyRef.current = "";
          setDemoTrialState(null);
        }
        if (tourActiveTabRef.current !== "owner") {
          tourActiveTabRef.current = "owner";
          setActiveTab("owner");
          window.scrollTo({ top: 0, behavior: "auto" });
        }

        if (elapsed < 12600) {
          smoothScrollSegment((elapsed - 10200) / 2400, 0.14, 0.86);
        } else {
          const ct = elapsed - 12600;
          const typedCount = Math.min(
            DEMO_CHAT_QUESTION.length,
            Math.max(0, Math.floor((Math.max(0, ct - 150) / 1100) * DEMO_CHAT_QUESTION.length))
          );
          const sent = ct >= 1400; // Sends & speaks right at ~14.0s into the Auto Demo
          const nextChat: DemoChatState = {
            open: true,
            typedInput: DEMO_CHAT_QUESTION.slice(0, typedCount),
            question: DEMO_CHAT_QUESTION,
            sent,
          };
          const chatKey = `${nextChat.open}|${nextChat.typedInput}|${nextChat.sent}`;
          if (lastDemoChatKeyRef.current !== chatKey) {
            lastDemoChatKeyRef.current = chatKey;
            setDemoChatState(nextChat);
          }
        }
      }

      tourRafRef.current = requestAnimationFrame(tick);
    };

    tourRafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointerdown", handleUserClick);
      if (tourRafRef.current !== null) {
        cancelAnimationFrame(tourRafRef.current);
        tourRafRef.current = null;
      }
    };
  }, [finishTourNaturally, isTouring, stopTour]);

  const switchTab = useCallback(
    (tab: AppTab) => {
      if (isTouring) stopTour();
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [isTouring, stopTour]
  );

  const handleBookTrialWithGoal = useCallback(
    (goal?: string) => {
      if (goal) setPreselectedGoal(goal);
      switchTab("trial");
    },
    [switchTab]
  );

  const handleCreateLead = useCallback(
    async (payload: {
      name: string;
      phone: string;
      email?: string;
      goal: string;
      time: string;
      source: string;
    }): Promise<TrialLead> => {
      const newLead: TrialLead = {
        id: `wfc-${Date.now()}`,
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        goal: payload.goal,
        time: payload.time,
        source: payload.source,
        status: "New",
        createdAt: new Date().toISOString(),
      };

      setLeads((prev) => {
        const next = [newLead, ...prev];
        saveLeads(next);
        return next;
      });

      void submitTrialToGoogleSheet(payload);
      return newLead;
    },
    []
  );

  const handleChangeStatus = useCallback((id: string, status: LeadStatus) => {
    setLeads((prev) => updateLeadStatus(prev, id, status));
  }, []);

  const handleDeleteLead = useCallback((id: string) => {
    setLeads((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveLeads(next);
      return next;
    });
  }, []);

  const handleSaveConsent = (prefs: ConsentPreferences) => {
    saveConsent(prefs);
    setConsent(prefs);
    setBannerVisible(false);
    setCookieSettingsOpen(false);
  };

  return (
    <div className="vision-ambient-canvas min-h-[100dvh] text-[#F8FAFC] overflow-x-hidden">
      <Navbar
        isTouring={isTouring}
        tourProgress={tourProgress}
        onToggleTour={handleToggleTour}
        onGoHome={() => switchTab("home")}
        onOpenQR={() => setQrModalOpen(true)}
        onOpenIOSGuide={() => setIosGuideOpen(true)}
      />

      <main className="pt-8 pb-28 sm:pt-0">
        {activeTab === "home" && (
          <HomeView
            onOpenFacilities={() => switchTab("facilities")}
            onBookTrial={handleBookTrialWithGoal}
            onOpenLegal={(doc) => setLegalDoc(doc)}
            onOpenCookieSettings={() => setCookieSettingsOpen(true)}
            onOpenQR={() => setQrModalOpen(true)}
          />
        )}

        {activeTab === "facilities" && (
          <FacilitiesView onBookTrial={handleBookTrialWithGoal} />
        )}

        {activeTab === "trial" && (
          <TrialBookingView
            preselectedGoal={preselectedGoal}
            demoTrialState={demoTrialState}
            onCreateLead={handleCreateLead}
          />
        )}

        {activeTab === "owner" && (
          <OwnerView
            leads={leads}
            ownerUnlocked={ownerUnlocked}
            isTourPreview={isTouring}
            onUnlock={() => setOwnerUnlocked(true)}
            onLock={() => setOwnerUnlocked(false)}
            onChangeStatus={handleChangeStatus}
            onDeleteLead={handleDeleteLead}
          />
        )}
      </main>

      {/* Native Mobile-App Floating Apple Liquid Glass Bottom Dock */}
      <BottomGlassDock
        activeTab={activeTab}
        ownerUnlocked={ownerUnlocked}
        onSelectTab={switchTab}
      />

      {/* Offline mode banner */}
      {!isOnline && (
        <div
          role="status"
          className="fixed top-16 left-1/2 z-50 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/50 bg-[#120C10]/92 px-4 py-1.5 text-xs font-medium text-[#FDE68A] backdrop-blur-xl"
        >
          <WifiOff className="h-3.5 w-3.5" />
          Offline Mode — Cached data active
        </div>
      )}

      {/* Floating 100% client-side AI Concierge with natural female voice reader */}
      <AIConcierge
        demoChatState={demoChatState}
        onDemoSpeechEnd={handleDemoSpeechEnd}
        onCreateLead={handleCreateLead}
      />

      {/* Bottom-left Liquid Glass Cookie Consent & Privacy Settings */}
      <CookieConsent
        bannerVisible={bannerVisible}
        settingsOpen={cookieSettingsOpen}
        initialPrefs={consent}
        onSave={handleSaveConsent}
        onOpenSettings={() => setCookieSettingsOpen(true)}
        onCloseSettings={() => setCookieSettingsOpen(false)}
      />

      {/* Modals */}
      <ReceptionQRModal open={qrModalOpen} onClose={() => setQrModalOpen(false)} />
      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
      <IOSInstallModal open={iosGuideOpen} onClose={() => setIosGuideOpen(false)} />
    </div>
  );
}
