import { useCallback, useEffect, useRef, useState } from "react";

const PREFERRED_FEMALE_VOICES = [
  "Google UK English Female",
  "Microsoft Aria Online (Natural)",
  "Microsoft Aria Online",
  "Microsoft Jenny Online (Natural)",
  "Microsoft Sonia Online (Natural)",
  "Samantha",
  "Karen",
  "Moira",
  "Serena",
  "Victoria",
  "Google US English",
];

function selectNaturalFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  for (const preferred of PREFERRED_FEMALE_VOICES) {
    const exact = voices.find((v) => v.name.toLowerCase().includes(preferred.toLowerCase()));
    if (exact) return exact;
  }

  const femaleMatch = voices.find((v) =>
    /en[-_]/i.test(v.lang) && /(female|aria|jenny|sonia|samantha|victoria|karen|zira|hazel|eva|emma|libby|susan|fiona)/i.test(v.name)
  );
  if (femaleMatch) return femaleMatch;

  const englishMatch = voices.find((v) => /^en(-|_)/i.test(v.lang));
  return englishMatch || voices[0] || null;
}

export function useSpeechReader() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const keepAliveRef = useRef<number | null>(null);

  const clearKeepAlive = useCallback(() => {
    if (keepAliveRef.current !== null) {
      window.clearInterval(keepAliveRef.current);
      keepAliveRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    setSupported(true);

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      clearKeepAlive();
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [clearKeepAlive]);

  const stop = useCallback(() => {
    clearKeepAlive();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, [clearKeepAlive]);

  const speak = useCallback(
    (id: string, text: string, onEnd?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        onEnd?.();
        return;
      }

      clearKeepAlive();
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const cleaned = text
        .replace(/[*_`#]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      if (!cleaned) {
        onEnd?.();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const liveVoices = window.speechSynthesis.getVoices();
      if (liveVoices.length) {
        voicesRef.current = liveVoices;
      }
      const voices = liveVoices.length ? liveVoices : voicesRef.current;
      const chosen = selectNaturalFemaleVoice(voices);
      if (chosen) {
        utterance.voice = chosen;
      }
      utterance.lang = chosen?.lang || "en-US";
      utterance.volume = 1;
      utterance.rate = 0.95;
      utterance.pitch = 1.06;

      let ended = false;
      const handleFinish = () => {
        if (ended) return;
        ended = true;
        clearKeepAlive();
        setSpeakingId((curr) => (curr === id ? null : curr));
        onEnd?.();
      };

      utterance.onstart = () => {
        setSpeakingId(id);
        clearKeepAlive();
        // Prevent Chrome's mid-sentence speechSynthesis cutoff bug
        keepAliveRef.current = window.setInterval(() => {
          if (window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          } else {
            clearKeepAlive();
          }
        }, 5000);
      };
      utterance.onend = handleFinish;
      utterance.onerror = handleFinish;

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [clearKeepAlive]
  );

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
