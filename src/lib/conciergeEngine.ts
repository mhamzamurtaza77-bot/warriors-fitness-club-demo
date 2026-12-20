import { WFC_BUSINESS } from "./constants";

export interface ConciergeDraftBooking {
  step: "name" | "phone" | "goal" | "time";
  name?: string;
  phone?: string;
  email?: string;
  goal?: string;
  time?: string;
}

export interface ConciergeReplyResult {
  reply: string;
  nextDraft: ConciergeDraftBooking | null;
  bookedTrial?: {
    name: string;
    phone: string;
    email?: string;
    goal: string;
    time: string;
    source: string;
  };
  suggestions?: string[];
}

function detectGoal(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/female|ladies|women|morning slot|10\s*am|10:00/.test(lower)) {
    return "Female Morning Slot";
  }
  if (/zumba|aerobics|dance|group class/.test(lower)) {
    return "Zumba & Aerobics";
  }
  if (/calisthenics|bodyweight|pull[\s-]?up|rig/.test(lower)) {
    return "Calisthenics";
  }
  if (/personal\s*train|coach|1[\s-]?on[\s-]?1|\bpt\b/.test(lower)) {
    return "Personal Training";
  }
  if (/standard|membership|gym|strength|powerlift|weight|cardio|lifefitness/.test(lower)) {
    return "Standard Membership";
  }
  return undefined;
}

function detectTimeSlot(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/female|10\s*am|11\s*am|12\s*pm|1\s*pm|midday|noon/.test(lower)) {
    return "Female Morning Slot (10:00 AM – 2:00 PM)";
  }
  if (/early|dawn|fajr|[5-9]\s*am/.test(lower)) {
    return "Early Morning (5:00 AM – 9:30 AM)";
  }
  if (/afternoon|[2-5]\s*pm/.test(lower)) {
    return "Afternoon Session (2:30 PM – 5:30 PM)";
  }
  if (/late\s*night|midnight|night|11\s*pm|12\s*am|[1-4]\s*am|24/.test(lower)) {
    return "Late Night 24/7 Access (10:30 PM – 4:30 AM)";
  }
  if (/evening|[6-9]\s*pm|10\s*pm/.test(lower)) {
    return "Prime Evening (6:00 PM – 10:00 PM)";
  }
  return undefined;
}

function extractPhone(text: string): string | undefined {
  const match =
    text.match(/(?:\+?92[\s-]?|0)?3\d{2}[\s-]?\d{7}\b/) ||
    text.match(/\b\d{10,13}\b/);
  return match ? match[0].trim() : undefined;
}

function extractEmail(text: string): string | undefined {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0].trim() : undefined;
}

function extractInlineName(text: string): string | undefined {
  const explicit = text.match(
    /(?:my name is|i am|i'm|name[:\s]+)\s*([a-zA-Z]+(?:\s+[a-zA-Z]+){0,2})/i
  );
  if (explicit && explicit[1]) {
    const cleaned = explicit[1].trim();
    if (!/^(booking|looking|asking|calling|trying|interested|ready|here)$/i.test(cleaned)) {
      return cleaned;
    }
  }
  return undefined;
}

export function getConciergeResponse(
  rawInput: string,
  currentDraft: ConciergeDraftBooking | null
): ConciergeReplyResult {
  const text = rawInput.trim();
  const lower = text.toLowerCase();

  if (currentDraft && /^(cancel|stop|exit|never mind|nevermind|reset)$/i.test(lower)) {
    return {
      reply:
        "No problem, I have paused your trial booking. Ask me anything about Warriors Fitness Club timings, equipment, or location whenever you are ready.",
      nextDraft: null,
      suggestions: [
        "What are your timings & female hours?",
        "What equipment do you have?",
        "Where are you located?",
      ],
    };
  }

  if (currentDraft) {
    const updated: ConciergeDraftBooking = { ...currentDraft };
    const foundPhone = extractPhone(text);
    const foundEmail = extractEmail(text);
    const foundGoal = detectGoal(text);
    const foundTime = detectTimeSlot(text);

    if (foundEmail) updated.email = foundEmail;
    if (foundGoal && updated.step !== "name") updated.goal = foundGoal;
    if (foundTime && updated.step !== "name") updated.time = foundTime;

    if (updated.step === "name") {
      const cleanedName = (
        extractInlineName(text) ||
        text.replace(foundPhone || "", "").replace(foundEmail || "", "")
      )
        .replace(/[^a-zA-Z\s'.-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      if (cleanedName.length < 2) {
        return {
          reply: "Please share your full name so I can issue your digital Free Trial Pass.",
          nextDraft: updated,
        };
      }
      updated.name = cleanedName;
      if (foundPhone) {
        updated.phone = foundPhone;
        if (updated.goal && updated.time) return finalizeBooking(updated);
        updated.step = updated.goal ? "time" : "goal";
        return askForNextField(updated);
      }
      updated.step = "phone";
      return askForNextField(updated);
    }

    if (updated.step === "phone") {
      const phone =
        foundPhone || (text.replace(/\D/g, "").length >= 9 ? text.trim() : undefined);
      if (!phone) {
        return {
          reply:
            "Please enter a valid phone or WhatsApp number (for example, 0311-5656592) so reception can confirm your pass.",
          nextDraft: updated,
        };
      }
      updated.phone = phone;
      if (updated.goal && updated.time) return finalizeBooking(updated);
      updated.step = updated.goal ? "time" : "goal";
      return askForNextField(updated);
    }

    if (updated.step === "goal") {
      updated.goal = foundGoal || text.slice(0, 60) || "Standard Membership";
      if (updated.goal === "Female Morning Slot" && !updated.time) {
        updated.time = "Female Morning Slot (10:00 AM – 2:00 PM)";
        return finalizeBooking(updated);
      }
      if (updated.time) return finalizeBooking(updated);
      updated.step = "time";
      return askForNextField(updated);
    }

    if (updated.step === "time") {
      updated.time = foundTime || text.slice(0, 60) || "Prime Evening (6:00 PM – 10:00 PM)";
      return finalizeBooking(updated);
    }
  }

  const wantsBooking =
    /(book|free trial|trial pass|try the gym|visit|register|sign up|join|appointment|slot)/.test(
      lower
    );
  const inlinePhone = extractPhone(text);
  const inlineName = extractInlineName(text);
  const inlineGoal = detectGoal(text);
  const inlineTime = detectTimeSlot(text);
  const inlineEmail = extractEmail(text);

  if (wantsBooking || (inlinePhone && inlineName)) {
    const draft: ConciergeDraftBooking = {
      step: "name",
      name: inlineName,
      phone: inlinePhone,
      email: inlineEmail,
      goal: inlineGoal,
      time: inlineTime,
    };

    if (draft.name && draft.phone) {
      draft.goal = draft.goal || "Standard Membership";
      draft.time =
        draft.time ||
        (draft.goal === "Female Morning Slot"
          ? "Female Morning Slot (10:00 AM – 2:00 PM)"
          : "Prime Evening (6:00 PM – 10:00 PM)");
      return finalizeBooking(draft);
    }

    if (!draft.name) {
      draft.step = "name";
      return {
        reply: "I can issue your Free Trial Pass right here in seconds. What is your full name?",
        nextDraft: draft,
      };
    }

    if (!draft.phone) {
      draft.step = "phone";
      return askForNextField(draft);
    }
  }

  if (/(female|ladies|women|girls|parda|separate)/.test(lower)) {
    return {
      reply: `Yes, Warriors Fitness Club has dedicated female-only timings from 10:00 AM to 2:00 PM daily (Sunday through Saturday). Members enjoy smart biometric turnstile access, LifeFitness commercial cardio, Zumba & Aerobics, and guided coaching. Would you like to book a Free Trial in the female morning slot?`,
      nextDraft: null,
      suggestions: ["Book a female morning trial", "What equipment do you have?", "Where are you located?"],
    };
  }

  if (/(time|timing|hour|open|close|sunday|schedule|24\/7|24 hour|late night)/.test(lower)) {
    return {
      reply: `Warriors Fitness Club is open 24 hours a day, 7 days a week (Sunday through Saturday). Dedicated female timings run from 10:00 AM to 2:00 PM daily. Entry is managed through our smart biometric turnstile gate.`,
      nextDraft: null,
      suggestions: ["Book a free trial pass", "Do you have female timings?", "Where are you located?"],
    };
  }

  if (/(location|address|where|map|direction|g-10|g10|shahzaib|arcade|plus code|islamabad)/.test(lower)) {
    return {
      reply: `We are located at ${WFC_BUSINESS.fullAddress} (Google Plus Code: ${WFC_BUSINESS.plusCode}). Tap Directions on the Home or Free Trial tab for one-tap Google Maps navigation.`,
      nextDraft: null,
      suggestions: ["What are your timings?", "Contact on WhatsApp", "Book a free trial pass"],
    };
  }

  if (/(phone|whatsapp|call|contact|number|reach|desk|reception)/.test(lower)) {
    return {
      reply: `You can call or message Warriors Fitness Club reception directly on WhatsApp at ${WFC_BUSINESS.phoneLocal} (${WFC_BUSINESS.phoneDisplay}). Our team responds promptly for membership fees, tours, and trial confirmations.`,
      nextDraft: null,
      suggestions: ["Book a free trial pass", "Where are you located?", "What are your timings?"],
    };
  }

  if (/(equip|machine|lifefitness|cardio|powerlift|squat|bench|deadlift|dumbbell|barbell|plate|weight|elliptical|bike|biometric|turnstile)/.test(lower)) {
    return {
      reply:
        "Our club features a smart biometric turnstile entry gate, a LifeFitness commercial cardio zone with ellipticals and recumbent bikes, a dedicated strength & powerlifting floor (squat rack, bench press, deadlift platform, dumbbells, barbells, and plate-loaded machines), plus a studio for Zumba, aerobics, and calisthenics.",
      nextDraft: null,
      suggestions: ["What classes & programs do you offer?", "Book a free trial pass", "Read member reviews"],
    };
  }

  if (/(zumba|aerobics|calisthenics|personal train|coach|class|program|pt\b)/.test(lower)) {
    return {
      reply:
        "Warriors Fitness Club offers Standard Memberships, 1-on-1 Personal Training, Zumba & Aerobics sessions, Calisthenics training, and dedicated Female Morning Slot access from 10:00 AM to 2:00 PM daily.",
      nextDraft: null,
      suggestions: ["Book a Personal Training trial", "Book Zumba & Aerobics trial", "What are your timings?"],
    };
  }

  if (/(price|fee|cost|rate|plan|package|monthly|membership|charge|how much|discount)/.test(lower)) {
    return {
      reply: `Membership plans vary depending on duration and whether you choose Standard access, Personal Training, Zumba & Aerobics, or Calisthenics. For current fee packages, message reception on WhatsApp at ${WFC_BUSINESS.phoneLocal} or claim a Free Trial Pass first to tour the floor.`,
      nextDraft: null,
      suggestions: ["Book a free trial pass", "WhatsApp number", "What equipment do you have?"],
    };
  }

  if (/(review|rating|clean|safe|good|google)/.test(lower)) {
    return {
      reply: `Warriors Fitness Club holds a ${WFC_BUSINESS.rating}-star rating across ${WFC_BUSINESS.reviewCount} Google Reviews with smart biometric turnstile entry. Verified member Muhammad Ibrahim Nawaz writes: "${WFC_BUSINESS.verifiedReview.quote}"`,
      nextDraft: null,
      suggestions: ["Book a free trial pass", "What equipment do you have?", "What are your timings?"],
    };
  }

  if (/^(hi|hello|hey|salam|assalam|aoa|good morning|good evening)/.test(lower)) {
    return {
      reply:
        "Assalam-o-Alaikum and welcome to Warriors Fitness Club, G-10 Markaz, Islamabad. We are open 24 hours a day, 7 days a week (Sunday through Saturday), with dedicated female timings from 10:00 AM to 2:00 PM daily. How can I help you today?",
      nextDraft: null,
      suggestions: [
        "What are your timings & female hours?",
        "What equipment do you have?",
        "Book a free trial pass",
      ],
    };
  }

  return {
    reply: `Warriors Fitness Club is located at ${WFC_BUSINESS.fullAddress}. We are open 24 hours a day, 7 days a week (Sunday through Saturday), with dedicated female timings from 10:00 AM to 2:00 PM daily, LifeFitness cardio, powerlifting racks, and smart biometric entry. Call or WhatsApp ${WFC_BUSINESS.phoneLocal}, or ask me to book your Free Trial Pass right now.`,
    nextDraft: null,
    suggestions: [
      "Book a free trial pass",
      "What are your timings & female hours?",
      "Where are you located?",
    ],
  };
}

function askForNextField(draft: ConciergeDraftBooking): ConciergeReplyResult {
  if (draft.step === "phone") {
    return {
      reply: `Thanks, ${draft.name}. What is your phone or WhatsApp number so our desk can confirm your Free Trial Pass?`,
      nextDraft: draft,
    };
  }
  if (draft.step === "goal") {
    return {
      reply: "Which program would you like to try?",
      nextDraft: draft,
      suggestions: [
        "Standard Membership",
        "Personal Training",
        "Zumba & Aerobics",
        "Calisthenics",
        "Female Morning Slot",
      ],
    };
  }
  return {
    reply: "Great choice. What time slot works best for your visit?",
    nextDraft: draft,
    suggestions: [
      "Early Morning (5 AM – 9:30 AM)",
      "Female Morning Slot (10 AM – 2 PM)",
      "Prime Evening (6 PM – 10 PM)",
      "Late Night 24/7 Access",
    ],
  };
}

function finalizeBooking(draft: ConciergeDraftBooking): ConciergeReplyResult {
  const booked = {
    name: draft.name || "WFC Guest",
    phone: draft.phone || "",
    email: draft.email,
    goal: draft.goal || "Standard Membership",
    time: draft.time || "Prime Evening (6:00 PM – 10:00 PM)",
    source: "AI Concierge",
  };

  return {
    reply: `Your Free Trial Pass is confirmed for ${booked.name} (${booked.goal}, ${booked.time}). It has been saved to our Owner Command Dashboard and sent to our Google Sheet tracker. Show this pass at reception on the Second Floor, Shahzaib Arcade, G-10 Markaz, G-10, Islamabad, or tap below to confirm on WhatsApp.`,
    nextDraft: null,
    bookedTrial: booked,
    suggestions: ["Where are you located?", "What equipment do you have?"],
  };
}
