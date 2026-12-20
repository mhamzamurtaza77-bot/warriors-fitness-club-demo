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
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const toggleSpeak = useCallback(
    (id: string, text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

      if (speakingId === id) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();

      const cleaned = text
        .replace(/[*_`#]/g, "")
        .replace(/\s+/g, " ")
        .trim();

      if (!cleaned) return;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const voices = voicesRef.current.length
        ? voicesRef.current
        : window.speechSynthesis.getVoices();
      const chosen = selectNaturalFemaleVoice(voices);
      if (chosen) {
        utterance.voice = chosen;
      }
      utterance.lang = chosen?.lang || "en-GB";
      utterance.rate = 0.95;
      utterance.pitch = 1.06;

      utterance.onstart = () => setSpeakingId(id);
      utterance.onend = () => setSpeakingId((curr) => (curr === id ? null : curr));
      utterance.onerror = () => setSpeakingId((curr) => (curr === id ? null : curr));

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId, stop]
  );

  return {
    supported,
    speakingId,
    toggleSpeak,
    stop,
  };
}
