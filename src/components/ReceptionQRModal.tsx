import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, Star, UserPlus, X } from "lucide-react";
import { WFC_BUSINESS, WFC_IMAGES } from "../lib/constants";

interface ReceptionQRModalProps {
  open: boolean;
  onClose: () => void;
}

type QRMode = "trial" | "review";

export const ReceptionQRModal: React.FC<ReceptionQRModalProps> = ({ open, onClose }) => {
  const [mode, setMode] = useState<QRMode>("trial");
  const [dataUrl, setDataUrl] = useState<string>("");

  const targetUrl =
    mode === "trial"
      ? `${typeof window !== "undefined" ? window.location.origin : "https://warriorsfitnessclub.pk"}/#book-trial`
      : WFC_BUSINESS.googleReviewUrl;

  useEffect(() => {
    if (!open) return;
    let active = true;
    QRCode.toDataURL(targetUrl, {
      width: 360,
      margin: 2,
      color: {
        dark: "#07080C",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "H",
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [open, targetUrl]);

  if (!open) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = mode === "trial" ? "wfc-walkin-trial-qr.png" : "wfc-google-review-qr.png";
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="liquid-glass w-full max-w-md rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="qr-modal-title" className="font-display text-2xl font-bold uppercase text-[#F8FAFC]">
              Reception QR Standee
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Print or scan at Shahzaib Arcade front desk
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR Code modal"
            className="spring-press inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#CBD5E1] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toggle */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-white/12 bg-[#07080C]/70 p-1">
          <button
            type="button"
            onClick={() => setMode("trial")}
            className={`spring-press inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === "trial" ? "bg-[#DC2626] text-white" : "text-[#94A3B8] hover:text-white"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Walk-In Trial
          </button>
          <button
            type="button"
            onClick={() => setMode("review")}
            className={`spring-press inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === "review" ? "bg-[#DC2626] text-white" : "text-[#94A3B8] hover:text-white"
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            5-Star Review
          </button>
        </div>

        {/* Printable card */}
        <div
          id="wfc-printable-qr"
          className="mt-5 flex flex-col items-center rounded-2xl bg-white p-6 text-center text-[#07080C]"
        >
          <div className="flex items-center gap-2">
            <img
              src={WFC_IMAGES.logo}
              width={32}
              height={32}
              decoding="async"
              onError={(e) => {
                e.currentTarget.src = WFC_IMAGES.logoFallback;
              }}
              alt="Warriors Fitness Club"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-md object-cover"
            />
            <span className="font-display text-xl font-bold uppercase tracking-[0.04em]">
              Warriors Fitness Club
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-[#475569]">
            {mode === "trial"
              ? "Scan to Claim Your Free Trial Pass"
              : "Scan to Rate Us 5 Stars on Google"}
          </p>

          <div className="mt-4 flex h-[220px] w-[220px] items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
            {dataUrl ? (
              <img
                src={dataUrl}
                width={220}
                height={220}
                decoding="async"
                alt={mode === "trial" ? "QR code for walk-in free trial booking" : "QR code for Google review"}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-xs text-slate-500">Generating QR code...</span>
            )}
          </div>

          <p className="mt-3 text-[11px] font-medium text-[#334155]">
            {WFC_BUSINESS.addressLine1}, G-10 Markaz, Islamabad
          </p>
          <p className="mt-0.5 font-mono-data text-[11px] font-semibold text-[#DC2626]">
            {WFC_BUSINESS.phoneDisplay} · Open 24 Hours (Sun–Sat)
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="spring-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 text-xs font-semibold text-[#F8FAFC] hover:bg-white/14 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="spring-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#DC2626] text-xs font-semibold text-white hover:bg-[#EF4444] cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print Standee
          </button>
        </div>
      </div>
    </div>
  );
};
