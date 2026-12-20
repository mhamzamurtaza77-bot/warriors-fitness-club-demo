import type { TrialLead } from "./types";

export const GOOGLE_SHEET_URL =
  "https://script.google.com/macros/s/AKfycbzFcOr7H9uMYMxz_Ediv8iY8ASEeDFJ1ORKbHHJyy9DbWntfn5OjaAuci6zfGn7_PEh/exec";

export const WFC_OWNER_PIN = "1234";

export const WFC_IMAGES = {
  logo: "/wfc-logo-clean.png",
  logoFallback: "/assets/aistudio/image_eb3b1d3f.png",
  hero: "/src/assets/images/wfc_hero_gym_1797767650288.jpg",
  powerlifting: "/src/assets/images/wfc_powerlifting_zone_1797767652699.jpg",
  cardio: "/src/assets/images/wfc_cardio_zone_1797767653145.jpg",
  studio: "/src/assets/images/wfc_studio_zone_1797767651114.jpg",
} as const;

export const WFC_BUSINESS = {
  name: "Warriors Fitness Club",
  shortName: "WFC",
  tagline: "Built for discipline in G-10 Markaz.",
  addressLine1: "Second Floor, Shahzaib Arcade",
  addressLine2: "G-10 Markaz, G-10, Islamabad, 44090, Pakistan",
  fullAddress:
    "Second Floor, Shahzaib Arcade, G-10 Markaz, G-10, Islamabad, 44090, Pakistan",
  plusCode: "M2G8+GF Islamabad, Pakistan",
  phoneDisplay: "+92 311 5656592",
  phoneLocal: "0311-5656592",
  phoneTel: "tel:+923115656592",
  whatsappNumber: "923115656592",
  whatsappUrl:
    "https://wa.me/923115656592?text=Assalam-o-Alaikum%20Warriors%20Fitness%20Club%2C%20I%20want%20to%20inquire%20about%20membership%20and%20a%20Free%20Trial%20in%20G-10%20Markaz.",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Warriors+fitness+club+second+floor+Shahzaib+arcade+G-10+Markaz+Islamabad+44090",
  googleReviewUrl:
    "https://maps.google.com/?q=Warriors+Fitness+Club+G-10+Markaz+Islamabad",
  hours: "Open 24 Hours · 7 Days a Week (Sunday – Saturday)",
  hoursShort: "Open 24/7 · Sun – Sat",
  femaleTimings: "10:00 AM – 2:00 PM Daily",
  rating: "4.1",
  reviewCount: 11,
  verifiedReview: {
    author: "Muhammad Ibrahim Nawaz",
    role: "Verified Google Member Review",
    rating: 5,
    quote:
      "In love with this gym. A very neat and clean gym maintaining good standards, great staff, and advanced equipment.",
  },
} as const;

export const WFC_GOALS = [
  "Standard Membership",
  "Personal Training",
  "Zumba & Aerobics",
  "Calisthenics",
  "Female Morning Slot",
] as const;

export const WFC_TIME_SLOTS = [
  "Early Morning (5:00 AM – 9:30 AM)",
  "Female Morning Slot (10:00 AM – 2:00 PM)",
  "Afternoon Session (2:30 PM – 5:30 PM)",
  "Prime Evening (6:00 PM – 10:00 PM)",
  "Late Night 24/7 Access (10:30 PM – 4:30 AM)",
] as const;

export const WFC_FACILITIES = [
  {
    id: "biometric-gate",
    index: "01",
    title: "Smart Biometric Turnstile Entry Gate",
    summary:
      "Secure 24/7 automated turnstile access built exclusively for registered members—safe, fast check-in day or night across all seven days.",
    highlights: ["24/7 Verified Access", "Female Slot Privacy Control", "Zero Queue Entry"],
    image: WFC_IMAGES.hero,
    imageAlt:
      "Warriors Fitness Club main floor with smart biometric turnstile access in G-10 Markaz Islamabad",
    badge: "Access Control",
  },
  {
    id: "lifefitness-cardio",
    index: "02",
    title: "LifeFitness Commercial Cardio Deck",
    summary:
      "Commercial-grade LifeFitness ellipticals, recumbent bikes, and high-incline treadmills engineered for smooth endurance training and low-impact conditioning.",
    highlights: ["LifeFitness Ellipticals", "Recumbent Bikes", "High-Output Treadmills"],
    image: WFC_IMAGES.cardio,
    imageAlt:
      "LifeFitness commercial cardio machines including ellipticals and recumbent bikes at Warriors Fitness Club",
    badge: "Cardio Zone",
  },
  {
    id: "strength-powerlifting",
    index: "03",
    title: "Strength & Powerlifting Floor",
    summary:
      "Competition squat rack, flat and incline bench press stations, heavy deadlift platform, knurled barbells, calibrated dumbbells, and plate-loaded machines.",
    highlights: ["Squat Rack & Deadlift Platform", "Bench Press & Dumbbells", "Plate-Loaded Strength"],
    image: WFC_IMAGES.powerlifting,
    imageAlt:
      "Strength and powerlifting zone with squat rack, bench press, and deadlift platform at Warriors Fitness Club",
    badge: "Heavy Iron",
  },
  {
    id: "studio-calisthenics",
    index: "04",
    title: "Zumba, Aerobics & Calisthenics Studio",
    summary:
      "Spacious sprung-floor training studio equipped with a steel calisthenics pull-up rig, kettlebells, and coached group Zumba & aerobics classes.",
    highlights: ["Zumba & Aerobics", "Calisthenics Pull-Up Rig", "1-on-1 Personal Training"],
    image: WFC_IMAGES.studio,
    imageAlt:
      "Studio space for Zumba, aerobics, and calisthenics training at Warriors Fitness Club",
    badge: "Studio & PT",
  },
] as const;

export const INITIAL_WEEKLY_ACTIVITY = [
  { day: "Sun", checkins: 142, trials: 6 },
  { day: "Mon", checkins: 174, trials: 8 },
  { day: "Tue", checkins: 192, trials: 10 },
  { day: "Wed", checkins: 185, trials: 7 },
  { day: "Thu", checkins: 208, trials: 12 },
  { day: "Fri", checkins: 199, trials: 11 },
  { day: "Sat", checkins: 226, trials: 14 },
] as const;

export const SEED_TRIAL_LEADS: TrialLead[] = [
  {
    id: "wfc-seed-101",
    name: "Bilal Ahmed Khan",
    phone: "+92 300 5412890",
    email: "bilal.khan@example.com",
    goal: "Standard Membership",
    time: "Prime Evening (6:00 PM – 10:00 PM)",
    source: "Trial Form",
    status: "New",
    createdAt: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
  },
  {
    id: "wfc-seed-102",
    name: "Ayesha Tariq",
    phone: "+92 333 9182734",
    goal: "Female Morning Slot",
    time: "Female Morning Slot (10:00 AM – 2:00 PM)",
    source: "AI Concierge",
    status: "Contacted",
    createdAt: new Date(Date.now() - 1000 * 60 * 185).toISOString(),
  },
  {
    id: "wfc-seed-103",
    name: "Usman Raza",
    phone: "+92 312 4401928",
    email: "usman.r@example.com",
    goal: "Personal Training",
    time: "Early Morning (5:00 AM – 9:30 AM)",
    source: "Trial Form",
    status: "Joined",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 9).toISOString(),
  },
  {
    id: "wfc-seed-104",
    name: "Hina Mahmood",
    phone: "+92 345 7721304",
    goal: "Zumba & Aerobics",
    time: "Female Morning Slot (10:00 AM – 2:00 PM)",
    source: "Reception QR",
    status: "New",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
  {
    id: "wfc-seed-105",
    name: "Hamza Siddiqui",
    phone: "+92 321 6098123",
    goal: "Calisthenics",
    time: "Late Night 24/7 Access (10:30 PM – 4:30 AM)",
    source: "AI Concierge",
    status: "Contacted",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
  },
];
