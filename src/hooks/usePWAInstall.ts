import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type Listener = () => void;

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalIsInstalled = false;
let listenersInitialized = false;
const subscribers = new Set<Listener>();

function notify() {
  subscribers.forEach((cb) => cb());
}

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/**
 * Registers the global `beforeinstallprompt` and `appinstalled` listeners
 * immediately on page load so Chrome, Edge, and Android install prompts are
 * never missed before React components mount.
 */
export function initGlobalPWAInstallListener(): void {
  if (typeof window === "undefined" || listenersInitialized) return;
  listenersInitialized = true;
  globalIsInstalled = detectStandalone();

  window.addEventListener("beforeinstallprompt", (event: Event) => {
    event.preventDefault();
    globalDeferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    globalIsInstalled = true;
    globalDeferredPrompt = null;
    notify();
  });
}

// Initialize immediately on module evaluation
initGlobalPWAInstallListener();

export function usePWAInstall() {
  const [, setVersion] = useState(0);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    initGlobalPWAInstallListener();
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleChange = () => setVersion((v) => v + 1);
    subscribers.add(handleChange);
    // Sync immediately in case the prompt fired right before subscribe
    handleChange();

    return () => {
      subscribers.delete(handleChange);
    };
  }, []);

  const install = async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    const promptEvent = globalDeferredPrompt;
    if (!promptEvent) return "unavailable";

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") {
        globalIsInstalled = true;
      }
      globalDeferredPrompt = null;
      notify();
      return outcome;
    } catch {
      return "unavailable";
    }
  };

  return {
    isInstallable: Boolean(globalDeferredPrompt),
    isInstalled: globalIsInstalled,
    isIOS,
    install,
  };
}
