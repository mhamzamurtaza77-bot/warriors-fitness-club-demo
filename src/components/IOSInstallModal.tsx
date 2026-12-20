import React from "react";
import { CheckCircle2, MoreVertical, Share, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface IOSInstallModalProps {
  open: boolean;
  onClose: () => void;
}

export const IOSInstallModal: React.FC<IOSInstallModalProps> = ({ open, onClose }) => {
  const { isInstalled, isIOS } = usePWAInstall();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      onClick={onClose}
    >
      <div
        className="liquid-glass w-full max-w-sm rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="ios-install-title" className="font-display text-2xl font-bold uppercase text-[#F8FAFC]">
            {isInstalled ? "App Already Installed" : "Add to Home Screen"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="spring-press inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isInstalled ? (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#22C55E]/35 bg-[#16A34A]/15 p-3.5 text-sm text-[#E2E8F0]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4ADE80]" />
            <p>
              Warriors Fitness Club is already installed on your device for full-screen access to your Free Trial pass and 24/7 schedule.
            </p>
          </div>
        ) : isIOS ? (
          <ol className="mt-4 space-y-3 text-sm text-[#CBD5E1]">
            <li className="flex items-start gap-2.5">
              <span className="font-mono-data text-[#DC2626] font-semibold">1.</span>
              <span>
                Tap the <Share className="inline h-4 w-4 text-[#F8FAFC]" /> <strong>Share</strong> button in Safari&apos;s toolbar and select <strong>Add to Home Screen</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono-data text-[#DC2626] font-semibold">2.</span>
              <span>
                Tap <strong>Add</strong> for instant full-screen access to your trial pass and WFC schedule.
              </span>
            </li>
          </ol>
        ) : (
          <ol className="mt-4 space-y-3 text-sm text-[#CBD5E1]">
            <li className="flex items-start gap-2.5">
              <span className="font-mono-data text-[#DC2626] font-semibold">1.</span>
              <span>
                Open your browser menu (<MoreVertical className="inline h-4 w-4 text-[#F8FAFC]" />) or address bar icon and tap <strong>Install App</strong> or <strong>Add to Home Screen</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono-data text-[#DC2626] font-semibold">2.</span>
              <span>
                Confirm to launch Warriors Fitness Club like a native app with offline access.
              </span>
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="spring-press mt-6 min-h-[44px] w-full rounded-xl bg-[#DC2626] text-sm font-semibold text-white hover:bg-[#EF4444] cursor-pointer"
        >
          Got It
        </button>
      </div>
    </div>
  );
};
