import React from "react";
import { Download, Play, QrCode, Square } from "lucide-react";
import { WFC_IMAGES } from "../lib/constants";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface NavbarProps {
  isTouring: boolean;
  tourProgress: number;
  onToggleTour: () => void;
  onGoHome: () => void;
  onOpenQR: () => void;
  onOpenIOSGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isTouring,
  tourProgress,
  onToggleTour,
  onGoHome,
  onOpenQR,
  onOpenIOSGuide,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const handleInstallClick = () => {
    if (isInstallable && !isInstalled) {
      void install();
      return;
    }
    if (isIOS || isInstalled || !isInstallable) {
      onOpenIOSGuide();
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 min-h-14 border-b border-white/14 bg-[#0C080C]/65 backdrop-blur-xl">
      <div className="mx-auto flex min-h-14 max-w-[1280px] flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-h-[38px] items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 cursor-pointer"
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
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl object-cover border border-[#EF4444]/40 shadow-[0_0_16px_rgba(220,38,38,0.35)]"
          />
          <span className="font-display text-lg sm:text-2xl font-bold tracking-[0.04em] text-[#F8FAFC] uppercase whitespace-nowrap">
            <span className="sm:hidden">WFC</span>
            <span className="hidden sm:inline">Warriors Fitness Club</span>
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-tour-toggle="true"
            onClick={onToggleTour}
            aria-label={isTouring ? "Stop guided demo" : "Start Auto Demo tour"}
            className={`spring-press inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              isTouring
                ? "border-[#EF4444]/60 bg-[#DC2626] text-white"
                : "border-white/16 bg-white/8 text-[#E2E8F0] hover:bg-white/16 hover:text-white"
            }`}
          >
            {isTouring ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                <span>Stop Demo</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current text-[#FCA5A5]" />
                <span>Auto Demo</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleInstallClick}
            aria-label="Install Warriors Fitness Club App"
            className="spring-press inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/45 bg-[#DC2626]/24 px-2.5 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#DC2626]/36 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#FCA5A5]" />
            <span>Install App</span>
          </button>

          <button
            type="button"
            onClick={onOpenQR}
            aria-label="Open Reception QR Code"
            className="spring-press inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC] hover:bg-white/18 whitespace-nowrap cursor-pointer"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>Reception QR</span>
          </button>
        </div>
      </div>

      {/* Subtle compositor-only tour progress indicator */}
      {isTouring && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
          <div
            className="h-full origin-left bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#F59E0B]"
            style={{ transform: `scaleX(${Math.min(1, Math.max(0, tourProgress))})` }}
          />
        </div>
      )}
    </header>
  );
};
