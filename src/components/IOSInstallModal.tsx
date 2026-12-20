import React from "react";
import { Share, X } from "lucide-react";

interface IOSInstallModalProps {
  open: boolean;
  onClose: () => void;
}

export const IOSInstallModal: React.FC<IOSInstallModalProps> = ({ open, onClose }) => {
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
            Install on iPhone / iPad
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

        <ol className="mt-4 space-y-3 text-sm text-[#CBD5E1]">
          <li className="flex items-start gap-2.5">
            <span className="font-mono-data text-[#DC2626] font-semibold">1.</span>
            <span>
              Tap the <Share className="inline h-4 w-4 text-[#F8FAFC]" /> <strong>Share</strong> button in Safari&apos;s toolbar.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-mono-data text-[#DC2626] font-semibold">2.</span>
            <span>
              Scroll down and tap <strong>Add to Home Screen</strong>.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-mono-data text-[#DC2626] font-semibold">3.</span>
            <span>
              Tap <strong>Add</strong> for instant full-screen access to your trial pass and WFC schedule.
            </span>
          </li>
        </ol>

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
