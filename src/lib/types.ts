export type LeadStatus = "New" | "Contacted" | "Joined";

export interface TrialLead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  goal: string;
  time: string;
  source: string;
  status: LeadStatus;
  createdAt: string;
}

export interface ConsentPreferences {
  essential: true;
  analytics: boolean;
  personalization: boolean;
  decidedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  bookedTrial?: {
    name: string;
    phone: string;
    email?: string;
    goal: string;
    time: string;
    source: string;
  };
}
