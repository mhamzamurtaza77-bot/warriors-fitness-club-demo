import express from "express";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

app.use(express.json({ limit: "1mb" }));

const WFC_SYSTEM_INSTRUCTION = `You are the 24/7 AI Concierge for Warriors Fitness Club (WFC) in G-10 Markaz, Islamabad, Pakistan.
Always answer in clear, warm, concise, natural English (suitable for reading aloud). Avoid markdown asterisks, emojis, bullet clutter, or overly long walls of text—keep replies crisp (2–4 sentences unless asked for details).

Verified Warriors Fitness Club Facts (do not invent prices, promotions, or unverifiable claims):
- Name: Warriors Fitness Club (WFC)
- Exact Address: Second Floor, Shahzaib Arcade, G-10 Markaz, Islamabad, 44090, Pakistan (Google Plus Code: M2G8+GF Islamabad, Pakistan)
- Direct Phone & WhatsApp: +92 311 5656592 (0311-5656592)
- Operating Hours: Open 24 Hours, Monday through Saturday. Closed on Sunday (Sunday Off).
- Dedicated Female Timings: 10:00 AM to 2:00 PM (Monday to Saturday).
- Access Control: Smart Biometric Turnstile Entry Gate for members.
- Equipment & Facilities:
  1. Advanced plate-loaded strength machines
  2. LifeFitness commercial cardio zone (ellipticals, recumbent bikes, treadmills)
  3. Dedicated Powerlifting zone (squat rack, bench press, deadlift platform, dumbbells & barbells)
  4. Calisthenics rig & functional floor
- Programs: Standard Membership, Personal Training, Zumba & Aerobics, Calisthenics, and Female Morning Slot.
- Google Rating: 4.1 stars across 11 Google Reviews. Verified member review by Muhammad Ibrahim Nawaz: "In love with this gym. A very neat and clean gym maintaining good standards, great staff, and advanced equipment."
- Membership fees: Membership rates vary by duration and program (standard vs. personal training or group classes). Invite the user to book a Free Trial or message reception on WhatsApp at +92 311 5656592 for current fee plans.

Booking Capabilities:
If a visitor explicitly wants to book a Free Trial and provides at least their full name and phone/WhatsApp number, call the \`book_free_trial\` tool immediately. If they want to book but haven't shared their name or phone number yet, politely ask for their name, phone/WhatsApp number, preferred goal/program, and preferred time slot.`;

const WFC_TOOLS = [
  {
    type: "function" as const,
    name: "book_free_trial",
    description:
      "Book a free trial pass at Warriors Fitness Club (G-10 Markaz, Islamabad) once the visitor provides their name and phone/WhatsApp number.",
    parameters: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Visitor full name.",
        },
        phone: {
          type: "string",
          description: "Visitor phone or WhatsApp number (e.g., 0311-5656592 or +92 300 1234567).",
        },
        email: {
          type: "string",
          description: "Optional email address.",
        },
        goal: {
          type: "string",
          description:
            "Program goal: Standard Membership, Personal Training, Zumba & Aerobics, Calisthenics, or Female Morning Slot.",
        },
        time: {
          type: "string",
          description: "Preferred visit time (e.g., Morning 10 AM - 2 PM Female Slot, Evening 7 PM, Late Night 24/7).",
        },
      },
      required: ["name", "phone"],
    },
  },
];

let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return aiClient;
}

interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

interface TrialBookingPayload {
  name: string;
  phone: string;
  email: string;
  goal: string;
  time: string;
  source: string;
}

app.post("/api/concierge", async (req, res) => {
  try {
    const { messages } = req.body as { messages?: ChatMessageInput[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Please provide a message for the concierge." });
    }

    const sanitizedMessages = messages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-12);

    const lastUserMessage = sanitizedMessages[sanitizedMessages.length - 1];
    if (!lastUserMessage || lastUserMessage.role !== "user" || !lastUserMessage.content.trim()) {
      return res.status(400).json({ error: "Message content cannot be empty." });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "AI concierge service is not configured yet. Please check Settings > Secrets or contact reception on WhatsApp at +92 311 5656592.",
      });
    }

    const conversationSteps = sanitizedMessages.map((msg) =>
      msg.role === "user"
        ? { type: "user_input" as const, content: [{ type: "text" as const, text: msg.content.trim() }] }
        : { type: "model_output" as const, content: [{ type: "text" as const, text: msg.content.trim() }] }
    );

    const interaction1 = await ai.interactions.create({
      model: "gemini-helium",
      input: conversationSteps,
      system_instruction: WFC_SYSTEM_INSTRUCTION,
      tools: WFC_TOOLS,
      generation_config: {
        thinking_level: "low",
      },
      store: false,
    });

    const functionCalls = (interaction1.steps ?? []).filter(
      (step): step is Extract<typeof step, { type: "function_call" }> =>
        step.type === "function_call"
    );

    let bookedTrial: TrialBookingPayload | null = null;
    let replyText = interaction1.output_text?.trim() || "";

    if (functionCalls.length > 0) {
      const resultSteps = functionCalls.map((call) => {
        if (call.name === "book_free_trial") {
          const args = (call.arguments ?? {}) as Record<string, unknown>;
          const booking: TrialBookingPayload = {
            name: String(args.name ?? "").trim() || "WFC Guest",
            phone: String(args.phone ?? "").trim(),
            email: String(args.email ?? "").trim(),
            goal: String(args.goal ?? "").trim() || "Standard Membership",
            time: String(args.time ?? "").trim() || "Flexible / Open 24 Hours",
            source: "AI Concierge",
          };
          bookedTrial = booking;
          return {
            type: "function_result" as const,
            call_id: call.id,
            name: call.name,
            result: JSON.stringify({
              status: "confirmed",
              passHolder: booking.name,
              phone: booking.phone,
              goal: booking.goal,
              time: booking.time,
              location: "Second Floor, Shahzaib Arcade, G-10 Markaz, Islamabad",
            }),
          };
        }
        return {
          type: "function_result" as const,
          call_id: call.id,
          name: call.name,
          result: JSON.stringify({ error: "Unknown tool" }),
        };
      });

      const interaction2 = await ai.interactions.create({
        model: "gemini-helium",
        input: [...conversationSteps, ...(interaction1.steps ?? []), ...resultSteps],
        system_instruction: WFC_SYSTEM_INSTRUCTION,
        tools: WFC_TOOLS,
        generation_config: {
          thinking_level: "low",
        },
        store: false,
      });

      replyText = interaction2.output_text?.trim() || replyText;
    }

    if (!replyText && bookedTrial) {
      const b = bookedTrial as TrialBookingPayload;
      replyText = `Your free trial pass is confirmed for ${b.name} (${b.goal}, ${b.time}). Please show your pass at reception on the Second Floor, Shahzaib Arcade, G-10 Markaz, Islamabad.`;
    }

    return res.json({
      reply: replyText || "I'm here to help with WFC timings, equipment, programs, or booking a free trial at G-10 Markaz, Islamabad.",
      bookedTrial,
    });
  } catch (err: unknown) {
    console.error("Concierge API error:", err);
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED") || message.includes("403")) {
      return res.status(502).json({
        error: "Unable to connect to the AI concierge. Please verify the API key in Settings > Secrets.",
      });
    }
    if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
      return res.status(429).json({
        error: "The concierge is briefly busy. Please retry in a moment or message us directly on WhatsApp at +92 311 5656592.",
      });
    }
    return res.status(500).json({
      error: "Concierge is temporarily unavailable. You can reach WFC reception anytime on WhatsApp at +92 311 5656592.",
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", club: "Warriors Fitness Club G-10 Markaz" });
});

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("/{*splat}", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Warriors Fitness Club server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
