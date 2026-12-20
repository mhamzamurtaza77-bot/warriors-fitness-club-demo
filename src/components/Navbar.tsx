import React from "react";
import { Download, QrCode } from "lucide-react";
import { WFC_IMAGES } from "../lib/constants";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface NavbarProps {
  onGoHome: () => void;
  onOpenQR: () => void;
  onOpenIOSGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onGoHome,
  onOpenQR,
  onOpenIOSGuide,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const handleInstallClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      onOpenIOSGuide();
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 border-b border-white/14 bg-[#0C080C]/60 backdrop-blur-2xl">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-h-[44px] items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Warriors Fitness Club Home"
        >
          <img
            src={WFC_IMAGES.logo}
            width={36}
            height={36}
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = WFC_IMAGES.logoFallback;
            }}
            alt="Warriors Fitness Club Spartan emblem"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-xl object-cover border border-[#EF4444]/40 shadow-[0_0_16px_rgba(220,38,38,0.35)]"
          />
          <span className="font-display text-xl sm:text-2xl font-bold tracking-[0.04em] text-[#F8FAFC] uppercase whitespace-nowrap">
            Warriors Fitness Club
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {!isInstalled && (isInstallable || isIOS) && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="spring-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#EF4444]/40 bg-[#DC2626]/20 px-3 text-xs font-semibold text-[#F8FAFC] hover:bg-[#DC2626]/32 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#FCA5A5]" />
              <span className="hidden sm:inline">Install App</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenQR}
            aria-label="Open Reception QR Code"
            className="spring-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/18 bg-white/10 px-3 text-xs font-medium text-[#F8FAFC] hover:bg-white/18 whitespace-nowrap cursor-pointer"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reception QR</span>
          </button>
        </div>
      </div>
    </header>
  );
};
