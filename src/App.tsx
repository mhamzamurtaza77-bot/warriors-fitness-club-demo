import { useCallback, useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { Navbar } from "./components/Navbar";
import { BottomGlassDock, type AppTab } from "./components/BottomGlassDock";
import { HomeView } from "./components/HomeView";
import { FacilitiesView } from "./components/FacilitiesView";
import { TrialBookingView } from "./components/TrialBookingView";
import { OwnerView } from "./components/OwnerView";
import { AIConcierge } from "./components/AIConcierge";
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

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [leads, setLeads] = useState<TrialLead[]>([]);
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [preselectedGoal, setPreselectedGoal] = useState("Standard Membership");
  const [consent, setConsent] = useState<ConsentPreferences | null>(null);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);

  const isOnline = useOnlineStatus();

  useEffect(() => {
    setLeads(loadLeads());
    const storedConsent = loadConsent();
    setConsent(storedConsent);
    if (!storedConsent) {
      setBannerVisible(true);
    }
  }, []);

  const switchTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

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
        onGoHome={() => switchTab("home")}
        onOpenQR={() => setQrModalOpen(true)}
        onOpenIOSGuide={() => setIosGuideOpen(true)}
      />

      <main>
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
            onCreateLead={handleCreateLead}
          />
        )}

        {activeTab === "owner" && (
          <OwnerView
            leads={leads}
            ownerUnlocked={ownerUnlocked}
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
      <AIConcierge onCreateLead={handleCreateLead} />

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
