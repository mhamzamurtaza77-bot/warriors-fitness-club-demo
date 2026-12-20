import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  MessageSquare,
  RotateCcw,
  Send,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { WFC_IMAGES } from "../lib/constants";
import {
  getConciergeResponse,
  type ConciergeDraftBooking,
} from "../lib/conciergeEngine";
import { buildMemberConfirmationWhatsAppLink } from "../lib/leadsStorage";
import { useSpeechReader } from "../hooks/useSpeechReader";
import type { ChatMessage, TrialLead } from "../lib/types";

export interface DemoChatState {
  open: boolean;
  typedInput: string;
  question: string;
  sent: boolean;
}

interface AIConciergeProps {
  demoChatState?: DemoChatState | null;
  onDemoSpeechEnd?: () => void;
  onCreateLead: (payload: {
    name: string;
    phone: string;
    email?: string;
    goal: string;
    time: string;
    source: string;
  }) => Promise<TrialLead>;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "wfc-welcome",
  role: "assistant",
  content:
    "Welcome to Warriors Fitness Club, G-10 Markaz Islamabad. We are open 24 hours a day, 7 days a week (Sunday through Saturday) with dedicated female timings from 10 AM to 2 PM daily. Ask about LifeFitness cardio, powerlifting racks, or book your Free Trial Pass right here.",
  timestamp: new Date().toISOString(),
};

const DEFAULT_PROMPTS = [
  "What are your timings & female hours?",
  "What equipment do you have?",
  "Book a free trial pass",
];

export const AIConcierge: React.FC<AIConciergeProps> = ({
  demoChatState = null,
  onDemoSpeechEnd,
  onCreateLead,
}) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_PROMPTS);
  const [draftBooking, setDraftBooking] = useState<ConciergeDraftBooking | null>(null);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const demoSpokenRef = useRef(false);
  const {
    supported: ttsSupported,
    speakingId,
    speak,
    toggleSpeak,
    stop: stopSpeech,
  } = useSpeechReader();

  const isDemoOpen = Boolean(demoChatState?.open);
  const effectiveOpen = isDemoOpen || open;
  const displayedInput = demoChatState?.open
    ? demoChatState.sent
      ? ""
      : demoChatState.typedInput
    : input;

  const displayedMessages: ChatMessage[] = React.useMemo(() => {
    if (!demoChatState?.open || !demoChatState.sent) return messages;
    const replyResult = getConciergeResponse(demoChatState.question, null);
    return [
      INITIAL_MESSAGE,
      {
        id: "demo-user-q",
        role: "user",
        content: demoChatState.question,
        timestamp: new Date().toISOString(),
      },
      {
        id: "demo-ai-a",
        role: "assistant",
        content: replyResult.reply,
        timestamp: new Date().toISOString(),
      },
    ];
  }, [demoChatState, messages]);

  useEffect(() => {
    if (effectiveOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [displayedMessages, effectiveOpen]);

  useEffect(() => {
    if (!effectiveOpen) {
      stopSpeech();
    }
  }, [effectiveOpen, stopSpeech]);

  // Auto Demo ONLY: automatically read the simulated reply aloud once and wait for onend
  useEffect(() => {
    if (demoChatState?.open && demoChatState.sent) {
      if (!demoSpokenRef.current) {
        demoSpokenRef.current = true;
        const replyMsg = displayedMessages.find((m) => m.id === "demo-ai-a");
        if (replyMsg && ttsSupported) {
          speak("demo-ai-a", replyMsg.content, () => {
            onDemoSpeechEnd?.();
          });
        } else {
          onDemoSpeechEnd?.();
        }
      }
    } else if (demoSpokenRef.current) {
      demoSpokenRef.current = false;
      if (speakingId === "demo-ai-a") {
        stopSpeech();
      }
    }
  }, [
    demoChatState?.open,
    demoChatState?.sent,
    displayedMessages,
    onDemoSpeechEnd,
    speak,
    speakingId,
    stopSpeech,
    ttsSupported,
  ]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const result = getConciergeResponse(text, draftBooking);
    setDraftBooking(result.nextDraft);
    setSuggestions(result.suggestions || []);
    setInput("");

    if (result.bookedTrial) {
      void onCreateLead({
        name: result.bookedTrial.name,
        phone: result.bookedTrial.phone,
        email: result.bookedTrial.email,
        goal: result.bookedTrial.goal,
        time: result.bookedTrial.time,
        source: "AI Concierge",
      });
    }

    const assistantMsg: ChatMessage = {
      id: `ai-${Date.now() + 1}`,
      role: "assistant",
      content: result.reply,
      timestamp: new Date().toISOString(),
      bookedTrial: result.bookedTrial,
    };

    // Never auto-speak on message arrival; voice plays strictly on demand via Listen button
    setMessages((prev) => [...prev, userMsg, assistantMsg]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleClearChat = () => {
    stopSpeech();
    setMessages([{ ...INITIAL_MESSAGE, timestamp: new Date().toISOString() }]);
    setSuggestions(DEFAULT_PROMPTS);
    setDraftBooking(null);
    setInput("");
  };

  return (
    <div
      className="fixed right-4 z-40 flex flex-col items-end"
      style={{ bottom: "calc(5.25rem + env(safe-area-inset-bottom))" }}
    >
      {effectiveOpen && (
        <section
          aria-label="Warriors Fitness Club 24/7 AI Concierge"
          className="liquid-glass-strong mb-3 flex w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl"
          style={{ maxHeight: "70dvh" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-white/14 px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={WFC_IMAGES.logo}
                width={36}
                height={36}
                decoding="async"
                onError={(e) => {
                  e.currentTarget.src = WFC_IMAGES.logoFallback;
                }}
                alt="WFC"
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-xl object-cover border border-[#EF4444]/40"
              />
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-[#F8FAFC]">
                  WFC Concierge
                </h3>
                <p className="truncate text-[11px] text-[#CBD5E1]">
                  24/7 Info & Free Trial Booking
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleClearChat}
                aria-label="Clear conversation"
                className="spring-press inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/12 bg-white/6 px-3 text-[11px] font-semibold text-[#E2E8F0] hover:bg-white/14 hover:text-white whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Concierge"
                className="spring-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/12 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
            {displayedMessages.map((msg) => {
              const isAssistant = msg.role === "assistant";
              const isSpeaking = speakingId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isAssistant ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isAssistant
                        ? "border border-white/12 bg-white/[0.06] text-[#F1F5F9]"
                        : "bg-[#DC2626] text-white"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>

                    {msg.bookedTrial && (
                      <div className="mt-3 rounded-xl border border-[#16A34A]/35 bg-[#16A34A]/12 p-3 text-xs text-[#F8FAFC]">
                        <div className="flex items-center gap-1.5 font-semibold text-[#86EFAC]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Trial Pass Saved
                        </div>
                        <p className="mt-1 text-[#E2E8F0]">
                          {msg.bookedTrial.name} · {msg.bookedTrial.goal}
                        </p>
                        <p className="text-[#CBD5E1]">{msg.bookedTrial.time}</p>
                        <a
                          href={buildMemberConfirmationWhatsAppLink(msg.bookedTrial)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 text-[11px] font-semibold text-white hover:bg-[#15803D]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Confirm on WhatsApp
                        </a>
                      </div>
                    )}
                  </div>

                  {/* On-demand natural female voice reader toggle */}
                  {isAssistant && ttsSupported && (
                    <button
                      type="button"
                      onClick={() => toggleSpeak(msg.id, msg.content)}
                      aria-label={isSpeaking ? "Stop reading reply" : "Listen to reply"}
                      className={`spring-press mt-1.5 inline-flex min-h-[32px] items-center gap-2 rounded-full border px-3 text-[11px] font-medium backdrop-blur-xl transition-colors cursor-pointer ${
                        isSpeaking
                          ? "border-[#DC2626]/50 bg-[#DC2626]/20 text-[#F8FAFC]"
                          : "border-white/12 bg-white/[0.06] text-[#CBD5E1] hover:bg-white/12 hover:text-white"
                      }`}
                    >
                      {isSpeaking ? (
                        <>
                          <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                            <span className="wave-bar-1 h-full w-[2px] rounded-full bg-[#DC2626]" />
                            <span className="wave-bar-2 h-full w-[2px] rounded-full bg-[#F8FAFC]" />
                            <span className="wave-bar-3 h-full w-[2px] rounded-full bg-[#DC2626]" />
                          </span>
                          <Square className="h-2.5 w-2.5 fill-current" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#DC2626]" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}

            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="spring-press min-h-[34px] rounded-xl border border-white/12 bg-white/[0.04] px-3 py-1.5 text-left text-[11px] text-[#CBD5E1] hover:border-white/25 hover:text-white cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-white/12 p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={displayedInput}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  draftBooking?.step === "name"
                    ? "Enter your full name..."
                    : draftBooking?.step === "phone"
                    ? "Enter your phone / WhatsApp..."
                    : "Ask about timings, gear, or book a trial..."
                }
                aria-label="Message WFC AI Concierge"
                className="min-h-[44px] flex-1 rounded-xl border border-white/14 bg-[#07080C]/85 px-3.5 text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#DC2626] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!displayedInput.trim()}
                aria-label="Send message"
                className="spring-press inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#DC2626] text-white hover:bg-[#EF4444] disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Floating launcher button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={effectiveOpen}
        aria-label={effectiveOpen ? "Close WFC Concierge" : "Open 24/7 WFC AI Concierge"}
        className="spring-press inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-[#DC2626] px-5 text-sm font-semibold text-white shadow-[0_14px_38px_-10px_rgba(220,38,38,0.65)] hover:bg-[#EF4444] cursor-pointer"
      >
        {effectiveOpen ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
        <span>{effectiveOpen ? "Close" : "Concierge"}</span>
      </button>
    </div>
  );
};
