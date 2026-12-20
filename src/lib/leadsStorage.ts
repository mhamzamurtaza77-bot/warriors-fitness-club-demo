import { GOOGLE_SHEET_URL, SEED_TRIAL_LEADS, WFC_BUSINESS } from "./constants";
import type { ConsentPreferences, LeadStatus, TrialLead } from "./types";

const LEADS_STORAGE_KEY = "wfc_trial_leads_v1";
const CONSENT_STORAGE_KEY = "wfc_cookie_consent_v1";

export function loadLeads(): TrialLead[] {
  try {
    const raw = window.localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(SEED_TRIAL_LEADS));
      return [...SEED_TRIAL_LEADS];
    }
    const parsed = JSON.parse(raw) as TrialLead[];
    if (!Array.isArray(parsed)) return [...SEED_TRIAL_LEADS];
    return parsed;
  } catch {
    return [...SEED_TRIAL_LEADS];
  }
}

export function saveLeads(leads: TrialLead[]): void {
  try {
    window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  } catch {
    // ignore storage quota errors
  }
}

export function updateLeadStatus(leads: TrialLead[], id: string, status: LeadStatus): TrialLead[] {
  const updated = leads.map((lead) => (lead.id === id ? { ...lead, status } : lead));
  saveLeads(updated);
  return updated;
}

export async function submitTrialToGoogleSheet(payload: {
  name: string;
  phone: string;
  email?: string;
  goal: string;
  time: string;
  source: string;
}): Promise<boolean> {
  try {
    await fetch(GOOGLE_SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        name: payload.name,
        phone: payload.phone,
        email: payload.email || "",
        goal: payload.goal,
        time: payload.time,
        source: payload.source,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export function normalizeWhatsAppPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.startsWith("92")) return digits;
  if (digits.startsWith("0")) return `92${digits.slice(1)}`;
  if (digits.length === 10) return `92${digits}`;
  return digits || WFC_BUSINESS.whatsappNumber;
}

export function buildLeadWhatsAppLink(lead: TrialLead): string {
  const target = normalizeWhatsAppPhone(lead.phone);
  const message = encodeURIComponent(
    `Assalam-o-Alaikum ${lead.name}, this is Warriors Fitness Club (G-10 Markaz, Islamabad). We received your Free Trial Pass request for ${lead.goal} (${lead.time}). Reply when you'd like to drop in at Shahzaib Arcade, 2nd Floor!`
  );
  return `https://wa.me/${target}?text=${message}`;
}

export function buildMemberConfirmationWhatsAppLink(lead: {
  name: string;
  phone: string;
  goal: string;
  time: string;
}): string {
  const message = encodeURIComponent(
    `Assalam-o-Alaikum Warriors Fitness Club! I've booked a Free Trial Pass.\nName: ${lead.name}\nPhone: ${lead.phone}\nProgram: ${lead.goal}\nPreferred Time: ${lead.time}\nLocation: G-10 Markaz, Islamabad.`
  );
  return `https://wa.me/${WFC_BUSINESS.whatsappNumber}?text=${message}`;
}

export function loadConsent(): ConsentPreferences | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConsentPreferences;
  } catch {
    return null;
  }
}

export function saveConsent(prefs: ConsentPreferences): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}
