import { useCallback, useEffect, useState } from "react";

declare global {
  interface Window {
    __wfcUtterance?: SpeechSynthesisUtterance | null;
  }
}

const PREFERRED_FEMALE_VOICES = [
  "Google UK English Female",
  "Microsoft Aria Online",
  "Samantha",
  "Zira",
  "Microsoft Jenny Online",
  "Microsoft Sonia Online",
  "Karen",
  "Moira",
  "Serena",
  "Victoria",
  "Google US English",
];

let activeKeepAliveTimer: number | null = null;
let pendingVoicesHandler: (() => void) | null = null;
let activeSpeechToken = 0;

function clearActiveKeepAlive() {
  if (activeKeepAliveTimer !== null) {
    window.clearInterval(activeKeepAliveTimer);
    activeKeepAliveTimer = null;
  }
}

function clearPendingVoicesHandler() {
  if (pendingVoicesHandler && typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.removeEventListener("voiceschanged", pendingVoicesHandler);
    pendingVoicesHandler = null;
  }
}

function splitIntoSentences(text: string): string[] {
  const normalized = text
    .replace(/[*_`#]/g, "")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/([.!?])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return [];

  return normalized
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => /[a-z0-9]/i.test(sentence));
}

function selectNaturalFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  for (const preferred of PREFERRED_FEMALE_VOICES) {
    const match = voices.find((v) => v.name.toLowerCase().includes(preferred.toLowerCase()));
    if (match) return match;
  }

  const femaleMatch = voices.find(
    (v) =>
      /en[-_]/i.test(v.lang) &&
      /(female|aria|jenny|sonia|samantha|victoria|karen|zira|hazel|eva|emma|libby|susan|fiona)/i.test(
        v.name
      )
  );
  if (femaleMatch) return femaleMatch;

  const englishMatch = voices.find((v) => /^en(-|_)/i.test(v.lang));
  return englishMatch || voices[0] || null;
}

export function stopFemaleSpeech(): void {
  activeSpeechToken += 1;
  if (typeof window === "undefined") return;
  clearActiveKeepAlive();
  clearPendingVoicesHandler();
  window.__wfcUtterance = null;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Single shared Female AI Voice helper used by both manual "Listen" buttons
 * and the "Auto Demo" guided tour. Splits long replies into short individual
 * sentences and chains them sequentially via `utter.onend` to prevent mobile
 * Android Chrome / iOS Safari mid-paragraph speech cutoffs, while keeping
 * `window.__wfcUtterance` referenced and running a 4-second keep-alive.
 */
export function speakFemale(
  text: string,
  onEndCallback?: () => void,
  onStartCallback?: () => void
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEndCallback?.();
    return;
  }

  const sentences = splitIntoSentences(text);
  if (!sentences.length) {
    onEndCallback?.();
    return;
  }

  stopFemaleSpeech();
  const token = activeSpeechToken;

  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  let finished = false;
  let started = false;

  const finishAll = () => {
    if (finished) return;
    finished = true;
    clearActiveKeepAlive();
    window.__wfcUtterance = null;
    if (token === activeSpeechToken) {
      onEndCallback?.();
    }
  };

  const runSpeak = (voices: SpeechSynthesisVoice[]) => {
    if (started || finished || token !== activeSpeechToken) return;
    started = true;
    clearPendingVoicesHandler();

    const chosen = selectNaturalFemaleVoice(voices);
    let currentIndex = 0;

    const speakNextSentence = () => {
      if (finished || token !== activeSpeechToken) return;
      if (currentIndex >= sentences.length) {
        finishAll();
        return;
      }

      const utter = new SpeechSynthesisUtterance(sentences[currentIndex]);
      if (chosen) {
        utter.voice = chosen;
      }
      utter.lang = chosen?.lang || "en-US";
      utter.volume = 1;
      utter.rate = 0.96;
      utter.pitch = 1.05;

      // Keep global strong reference so Chrome never GC's the utterance mid-sentence
      window.__wfcUtterance = utter;

      let sentenceHandled = false;
      const onSentenceDone = () => {
        if (sentenceHandled) return;
        sentenceHandled = true;
        clearActiveKeepAlive();

        if (token !== activeSpeechToken) {
          if (window.__wfcUtterance === utter) {
            window.__wfcUtterance = null;
          }
          return;
        }

        currentIndex += 1;
        if (currentIndex < sentences.length) {
          speakNextSentence();
        } else {
          finishAll();
        }
      };

      utter.onstart = () => {
        if (token !== activeSpeechToken) return;
        onStartCallback?.();
        clearActiveKeepAlive();
        activeKeepAliveTimer = window.setInterval(() => {
          if (token === activeSpeechToken && window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          } else {
            clearActiveKeepAlive();
          }
        }, 4000);
      };

      utter.onend = onSentenceDone;
      utter.onerror = onSentenceDone;

      window.speechSynthesis.speak(utter);
    };

    speakNextSentence();
  };

  const immediateVoices = window.speechSynthesis.getVoices();
  if (immediateVoices.length > 0) {
    runSpeak(immediateVoices);
    return;
  }

  // Wait briefly for onvoiceschanged if voices are still loading asynchronously
  const onVoicesReady = () => {
    const loaded = window.speechSynthesis.getVoices();
    if (loaded.length > 0) {
      runSpeak(loaded);
    }
  };
  pendingVoicesHandler = onVoicesReady;
  window.speechSynthesis.addEventListener("voiceschanged", onVoicesReady);

  // Fallback quickly if the browser never fires voiceschanged (speaks default English voice)
  window.setTimeout(() => {
    if (!started && !finished && token === activeSpeechToken) {
      runSpeak(window.speechSynthesis.getVoices());
    }
  }, 250);
}

export function useSpeechReader() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    setSupported(true);

    // Pre-warm available voices on mount
    window.speechSynthesis.getVoices();
    const warmVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", warmVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", warmVoices);
      stopFemaleSpeech();
    };
  }, []);

  const stop = useCallback(() => {
    stopFemaleSpeech();
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id: string, text: string, onEnd?: () => void) => {
    setSpeakingId(id);
    speakFemale(
      text,
      () => {
        setSpeakingId((curr) => (curr === id ? null : curr));
        onEnd?.();
      },
      () => setSpeakingId(id)
    );
  }, []);

  const toggleSpeak = useCallback(
    (id: string, text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

      if (speakingId === id) {
        stop();
        return;
      }

      speak(id, text);
    },
    [speakingId, speak, stop]
  );

  return {
    supported,
    speakingId,
    speak,
    toggleSpeak,
    stop,
  };
}
