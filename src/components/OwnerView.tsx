import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Delete,
  Download,
  Lock,
  MessageCircle,
  Search,
  Trash2,
  Unlock,
  UserPlus,
  Users,
} from "lucide-react";
import {
  INITIAL_WEEKLY_ACTIVITY,
  WFC_IMAGES,
  WFC_OWNER_PIN,
} from "../lib/constants";
import { buildLeadWhatsAppLink } from "../lib/leadsStorage";
import type { LeadStatus, TrialLead } from "../lib/types";

interface OwnerViewProps {
  leads: TrialLead[];
  ownerUnlocked: boolean;
  isTourPreview?: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onChangeStatus: (id: string, status: LeadStatus) => void;
  onDeleteLead: (id: string) => void;
}

function useAnimatedCount(target: number, active: boolean, duration = 950) {
  const [value, setValue] = useState(0);
  const prevTargetRef = useRef(0);
  const wasActiveRef = useRef(false);

  useEffect(() => {
    if (!active) {
      wasActiveRef.current = false;
      prevTargetRef.current = 0;
      setValue(0);
      return;
    }

    const startVal = wasActiveRef.current ? prevTargetRef.current : 0;
    wasActiveRef.current = true;
    prevTargetRef.current = target;
    const diff = target - startVal;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(startVal + diff * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, duration]);

  return value;
}

interface WeeklyPoint {
  day: string;
  checkins: number;
  trials: number;
}

interface LiveWeeklyChartProps {
  data: WeeklyPoint[];
  hoveredPoint: number | null;
  onHoverPoint: (index: number | null) => void;
}

const CHART_W = 680;
const CHART_H = 210;
const CHART_PAD_X = 36;
const CHART_PAD_TOP = 24;
const CHART_PAD_BOTTOM = 34;

function buildSmoothPath(pts: { x: number; y: number }[]) {
  if (!pts.length) return "";
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cx = ((prev.x + curr.x) / 2).toFixed(2);
    d += ` C ${cx} ${prev.y.toFixed(2)}, ${cx} ${curr.y.toFixed(2)}, ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`;
  }
  return d;
}

const LiveWeeklyChart: React.FC<LiveWeeklyChartProps> = React.memo(
  ({ data, hoveredPoint, onHoverPoint }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const clipRectRef = useRef<SVGRectElement | null>(null);
    const checkAreaRef = useRef<SVGPathElement | null>(null);
    const checkPathRef = useRef<SVGPathElement | null>(null);
    const trialPathRef = useRef<SVGPathElement | null>(null);
    const checkDotRefs = useRef<(SVGCircleElement | null)[]>([]);
    const trialDotRefs = useRef<(SVGCircleElement | null)[]>([]);
    const pulseCheckRef = useRef<SVGCircleElement | null>(null);
    const pulseTrialRef = useRef<SVGCircleElement | null>(null);
    const [revealKey, setRevealKey] = useState(1);

    const baseGeometry = useMemo(() => {
      const maxCheckins = Math.max(...data.map((d) => d.checkins)) * 1.14;
      const maxTrials = Math.max(...data.map((d) => d.trials)) * 1.28;
      const minY = CHART_PAD_TOP - 4;
      const maxY = CHART_H - CHART_PAD_BOTTOM - 4;

      const xAt = (i: number) =>
        CHART_PAD_X + (i / Math.max(1, data.length - 1)) * (CHART_W - CHART_PAD_X * 2);
      const yCheck = (v: number) =>
        CHART_PAD_TOP + (1 - v / maxCheckins) * (CHART_H - CHART_PAD_TOP - CHART_PAD_BOTTOM);
      const yTrial = (v: number) =>
        CHART_PAD_TOP + (1 - v / maxTrials) * (CHART_H - CHART_PAD_TOP - CHART_PAD_BOTTOM);

      const checkPoints = data.map((d, i) => ({ x: xAt(i), y: yCheck(d.checkins), raw: d }));
      const trialPoints = data.map((d, i) => ({ x: xAt(i), y: yTrial(d.trials), raw: d }));
      const checkPath = buildSmoothPath(checkPoints);
      const checkArea = `${checkPath} L ${checkPoints[checkPoints.length - 1].x} ${CHART_H - CHART_PAD_BOTTOM} L ${checkPoints[0].x} ${CHART_H - CHART_PAD_BOTTOM} Z`;
      const trialPath = buildSmoothPath(trialPoints);

      return { checkPoints, trialPoints, checkPath, checkArea, trialPath, minY, maxY };
    }, [data]);

    // Replay smooth draw-in whenever chart scrolls into view
    useEffect(() => {
      const el = containerRef.current;
      if (!el || typeof IntersectionObserver === "undefined") return;
      let wasVisible = false;
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting && !wasVisible) {
            wasVisible = true;
            setRevealKey((k) => k + 1);
          } else if (!entry.isIntersecting) {
            wasVisible = false;
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Ref-driven 60fps draw-in + gentle real-time undulation (zero React re-renders per frame)
    useEffect(() => {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        clipRectRef.current?.setAttribute("width", String(CHART_W));
        return;
      }

      let rafId = 0;
      const start = performance.now();
      const drawDuration = 1250;
      const { checkPoints, trialPoints, minY, maxY } = baseGeometry;
      const lastIdx = checkPoints.length - 1;

      const animate = (now: number) => {
        const elapsed = now - start;
        const t = elapsed / 1000;

        // Smooth left-to-right clip reveal
        const drawProgress = Math.min(1, elapsed / drawDuration);
        const easedDraw = 1 - Math.pow(1 - drawProgress, 3);
        clipRectRef.current?.setAttribute("width", (CHART_W * easedDraw).toFixed(2));

        // Gentle breathing wave on points so curves smoothly undulate at 60fps
        const liveCheckPts = checkPoints.map((pt, i) => {
          const wave = Math.sin(t * 2.1 + i * 0.95) * 4.2 + Math.cos(t * 1.15 + i * 0.5) * 1.8;
          const y = Math.max(minY, Math.min(maxY, pt.y + wave));
          return { x: pt.x, y };
        });
        const liveTrialPts = trialPoints.map((pt, i) => {
          const wave = Math.sin(t * 1.75 + i * 1.05 + 1.4) * 3.8 + Math.cos(t * 1.0 + i * 0.65) * 1.5;
          const y = Math.max(minY, Math.min(maxY, pt.y + wave));
          return { x: pt.x, y };
        });

        const cPath = buildSmoothPath(liveCheckPts);
        const cArea = `${cPath} L ${liveCheckPts[lastIdx].x} ${CHART_H - CHART_PAD_BOTTOM} L ${liveCheckPts[0].x} ${CHART_H - CHART_PAD_BOTTOM} Z`;
        const tPath = buildSmoothPath(liveTrialPts);

        checkPathRef.current?.setAttribute("d", cPath);
        checkAreaRef.current?.setAttribute("d", cArea);
        trialPathRef.current?.setAttribute("d", tPath);

        for (let i = 0; i <= lastIdx; i++) {
          checkDotRefs.current[i]?.setAttribute("cy", liveCheckPts[i].y.toFixed(2));
          trialDotRefs.current[i]?.setAttribute("cy", liveTrialPts[i].y.toFixed(2));
        }

        pulseCheckRef.current?.setAttribute("cy", liveCheckPts[lastIdx].y.toFixed(2));
        pulseTrialRef.current?.setAttribute("cy", liveTrialPts[lastIdx].y.toFixed(2));

        rafId = requestAnimationFrame(animate);
      };

      clipRectRef.current?.setAttribute("width", "0");
      rafId = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(rafId);
    }, [baseGeometry, revealKey]);

    const lastCheck = baseGeometry.checkPoints[baseGeometry.checkPoints.length - 1];
    const lastTrial = baseGeometry.trialPoints[baseGeometry.trialPoints.length - 1];

    return (
      <div ref={containerRef} className="relative overflow-x-auto no-scrollbar">
        {/* Soft flowing sheen across chart */}
        <div
          aria-hidden="true"
          className="wfc-chart-sweep pointer-events-none absolute inset-y-4 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
        />
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          className="h-[210px] w-full min-w-[440px]"
          role="img"
          aria-label="7-day biometric check-ins and free trial growth chart"
        >
          <defs>
            <linearGradient id="wfcGlassCrimson" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.46" />
              <stop offset="65%" stopColor="#DC2626" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wfcCrimsonStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="55%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#FCA5A5" />
            </linearGradient>
            <filter id="wfcCrimsonGlow" x="-10%" y="-20%" width="120%" height="150%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id="wfcChartRevealClip">
              <rect ref={clipRectRef} x="0" y="0" width={CHART_W} height={CHART_H} />
            </clipPath>
          </defs>

          {[0.25, 0.5, 0.75].map((ratio) => {
            const y = CHART_PAD_TOP + ratio * (CHART_H - CHART_PAD_TOP - CHART_PAD_BOTTOM);
            return (
              <line
                key={ratio}
                x1={CHART_PAD_X}
                y1={y}
                x2={CHART_W - CHART_PAD_X}
                y2={y}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="4 4"
              />
            );
          })}

          <g clipPath="url(#wfcChartRevealClip)">
            <path ref={checkAreaRef} d={baseGeometry.checkArea} fill="url(#wfcGlassCrimson)" />
            <path
              ref={checkPathRef}
              d={baseGeometry.checkPath}
              fill="none"
              stroke="url(#wfcCrimsonStroke)"
              strokeWidth="2.8"
              strokeLinecap="round"
              filter="url(#wfcCrimsonGlow)"
            />
            <path
              ref={trialPathRef}
              d={baseGeometry.trialPath}
              fill="none"
              stroke="#FCD34D"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              strokeLinecap="round"
              className="wfc-trial-dash-flow"
            />
          </g>

          {/* Pulsing live indicators on latest day */}
          <circle
            ref={pulseCheckRef}
            cx={lastCheck.x}
            cy={lastCheck.y}
            r={7}
            fill="#EF4444"
            className="wfc-pulse-ring pointer-events-none"
          />
          <circle
            ref={pulseTrialRef}
            cx={lastTrial.x}
            cy={lastTrial.y}
            r={6}
            fill="#FCD34D"
            className="wfc-pulse-ring pointer-events-none"
            style={{ animationDelay: "0.7s" }}
          />

          {baseGeometry.checkPoints.map((pt, i) => {
            const trialPt = baseGeometry.trialPoints[i];
            const active = hoveredPoint === i;
            return (
              <g
                key={pt.raw.day}
                onMouseEnter={() => onHoverPoint(i)}
                onMouseLeave={() => onHoverPoint(null)}
                className="cursor-pointer"
              >
                <rect x={pt.x - 28} y={0} width={56} height={CHART_H} fill="transparent" />
                <circle
                  ref={(el) => {
                    checkDotRefs.current[i] = el;
                  }}
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 6 : 3.8}
                  fill="#EF4444"
                  stroke="#090609"
                  strokeWidth="2"
                />
                <circle
                  ref={(el) => {
                    trialDotRefs.current[i] = el;
                  }}
                  cx={trialPt.x}
                  cy={trialPt.y}
                  r={active ? 5.2 : 3.2}
                  fill="#FCD34D"
                  stroke="#090609"
                  strokeWidth="2"
                />
                <text
                  x={pt.x}
                  y={CHART_H - 10}
                  textAnchor="middle"
                  className="fill-[#CBD5E1] text-[11px]"
                  style={{ fontFamily: "JetBrains Mono, monospace" }}
                >
                  {pt.raw.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }
);
LiveWeeklyChart.displayName = "LiveWeeklyChart";

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: "text-[#FECACA] border-[#EF4444]/45 bg-[#DC2626]/22",
  Contacted: "text-[#FDE68A] border-[#F59E0B]/45 bg-[#D97706]/22",
  Joined: "text-[#BBF7D0] border-[#22C55E]/45 bg-[#16A34A]/22",
};

export const OwnerView: React.FC<OwnerViewProps> = ({
  leads,
  ownerUnlocked,
  isTourPreview = false,
  onUnlock,
  onLock,
  onChangeStatus,
  onDeleteLead,
}) => {
  const showDashboard = ownerUnlocked || isTourPreview;
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | LeadStatus>("All");
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  const attemptUnlock = (candidate: string) => {
    if (candidate === WFC_OWNER_PIN) {
      setPin("");
      setPinError(null);
      onUnlock();
    } else {
      setPinError("Incorrect PIN. Demo PIN is 1234.");
      setTimeout(() => setPin(""), 220);
    }
  };

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    setPinError(null);
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      setTimeout(() => attemptUnlock(next), 120);
    }
  };

  const joinedCount = leads.filter((l) => l.status === "Joined").length;
  const activeMembers = useAnimatedCount(342 + joinedCount, showDashboard);
  const trackedTrials = useAnimatedCount(leads.length, showDashboard);
  const biometricCheckIns = useAnimatedCount(1326 + joinedCount * 3, showDashboard);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesStatus = statusFilter === "All" || lead.status === statusFilter;
      const matchesQuery =
        !q ||
        lead.name.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.goal.toLowerCase().includes(q) ||
        lead.source.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [leads, search, statusFilter]);

  const weeklyChartData = useMemo(() => {
    return INITIAL_WEEKLY_ACTIVITY.map((row, idx) =>
      idx === INITIAL_WEEKLY_ACTIVITY.length - 1
        ? { ...row, trials: Math.max(row.trials, leads.length + 9) }
        : row
    );
  }, [leads.length]);

  const handleExportCsv = () => {
    const headers = ["Name", "Phone", "Email", "Goal", "Preferred Time", "Source", "Status", "Created At"];
    const rows = filteredLeads.map((l) => [
      l.name,
      l.phone,
      l.email || "",
      l.goal,
      l.time,
      l.source,
      l.status,
      new Date(l.createdAt).toLocaleString(),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wfc-trial-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!showDashboard) {
    return (
      <div className="animate-view-in mx-auto flex min-h-[calc(100dvh-7rem)] max-w-[440px] flex-col items-center justify-center px-4 pt-20 pb-28">
        <div className="liquid-glass w-full rounded-[2rem] p-6 sm:p-8 text-center">
          <img
            src={WFC_IMAGES.logo}
            width={64}
            height={64}
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = WFC_IMAGES.logoFallback;
            }}
            alt="Warriors Fitness Club"
            referrerPolicy="no-referrer"
            className="mx-auto h-16 w-16 rounded-2xl object-cover border border-[#EF4444]/45 shadow-[0_10px_30px_-8px_rgba(220,38,38,0.55)]"
          />
          <h1 className="mt-4 font-display text-3xl font-bold uppercase text-[#F8FAFC]">
            Owner Command Center
          </h1>
          <p className="mt-1 text-xs text-[#E2E8F0]/80">
            Enter 4-digit PIN to unlock leads & analytics
          </p>

          {/* 4-dot PIN indicator */}
          <div className="mt-6 flex items-center justify-center gap-4" aria-label={`Entered ${pin.length} of 4 digits`}>
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border transition-all duration-150 ${
                  pin.length > idx
                    ? "scale-110 border-[#EF4444] bg-[#EF4444] shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                    : "border-white/30 bg-white/10"
                }`}
              />
            ))}
          </div>

          {pinError && (
            <p role="alert" className="mt-3 text-xs font-medium text-[#FECACA]">
              {pinError}
            </p>
          )}

          {/* Tactile iOS-style Liquid Glass keypad */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="spring-press liquid-glass-inset flex h-14 items-center justify-center rounded-2xl font-mono-data text-xl font-semibold text-[#F8FAFC] hover:bg-white/16 cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin("");
                setPinError(null);
              }}
              className="spring-press liquid-glass-inset flex h-14 items-center justify-center rounded-2xl text-xs font-medium text-[#CBD5E1] hover:bg-white/16 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleDigit("0")}
              className="spring-press liquid-glass-inset flex h-14 items-center justify-center rounded-2xl font-mono-data text-xl font-semibold text-[#F8FAFC] hover:bg-white/16 cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPin((p) => p.slice(0, -1))}
              aria-label="Backspace digit"
              className="spring-press liquid-glass-inset flex h-14 items-center justify-center rounded-2xl text-[#CBD5E1] hover:bg-white/16 cursor-pointer"
            >
              <Delete className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-[#CBD5E1]/75">
            <Lock className="h-3 w-3 text-[#EF4444]" />
            Demo PIN: <span className="font-mono-data text-[#F8FAFC]">1234</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-view-in mx-auto max-w-[1280px] space-y-5 px-4 pt-20 pb-36 sm:px-6 sm:pb-32">
      {/* Header */}
      <div className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-[2rem] p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <img
            src={WFC_IMAGES.logo}
            width={48}
            height={48}
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = WFC_IMAGES.logoFallback;
            }}
            alt="WFC"
            referrerPolicy="no-referrer"
            className="h-12 w-12 rounded-2xl object-cover border border-[#EF4444]/40"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#F8FAFC]">
              WFC Owner Command Dashboard
            </h1>
            <p className="text-xs text-[#E2E8F0]/80">
              Live leads synced with localStorage & Google Sheet backend
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="spring-press liquid-glass-inset inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-xs font-semibold text-[#F8FAFC] hover:bg-white/14 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onLock}
            className="spring-press inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gradient-to-b from-[#EF4444] to-[#B91C1C] px-4 text-xs font-semibold text-white cursor-pointer"
          >
            <Unlock className="h-3.5 w-3.5" />
            Lock Dashboard
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="liquid-glass rounded-[1.75rem] p-5">
          <div className="flex items-center justify-between text-xs text-[#CBD5E1]">
            <span>Active Members</span>
            <Users className="h-4 w-4 text-[#EF4444]" />
          </div>
          <p className="mt-2.5 font-mono-data text-3xl sm:text-4xl font-semibold text-[#F8FAFC]">
            {activeMembers.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#CBD5E1]/75">Smart biometric gate enrolled</p>
        </div>

        <div className="liquid-glass rounded-[1.75rem] p-5">
          <div className="flex items-center justify-between text-xs text-[#CBD5E1]">
            <span>Tracked Free Trials</span>
            <UserPlus className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2.5 font-mono-data text-3xl sm:text-4xl font-semibold text-[#F8FAFC]">
            {trackedTrials.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#CBD5E1]/75">Form, AI Concierge & Reception QR</p>
        </div>

        <div className="liquid-glass rounded-[1.75rem] p-5">
          <div className="flex items-center justify-between text-xs text-[#CBD5E1]">
            <span>24/7 Biometric Check-Ins</span>
            <Activity className="h-4 w-4 text-[#4ADE80]" />
          </div>
          <p className="mt-2.5 font-mono-data text-3xl sm:text-4xl font-semibold text-[#F8FAFC]">
            {biometricCheckIns.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#CBD5E1]/75">7-day cycle (Sunday – Saturday)</p>
        </div>
      </div>

      {/* 7-day Live Animated SVG Chart */}
      <div className="liquid-glass rounded-[1.75rem] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold uppercase text-[#F8FAFC]">
                7-Day Check-Ins & Trials
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/40 bg-[#DC2626]/18 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FECACA]">
                <span className="wfc-live-dot h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                Live
              </span>
            </div>
            <p className="text-xs text-[#CBD5E1]/80">
              Open 24 Hours · Sunday through Saturday
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#E2E8F0]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-[#EF4444]" />
              Check-Ins
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-[#FCD34D]" />
              Free Trials
            </span>
          </div>
        </div>

        <LiveWeeklyChart
          data={weeklyChartData}
          hoveredPoint={hoveredPoint}
          onHoverPoint={setHoveredPoint}
        />

        {hoveredPoint !== null && (
          <div className="mt-1 flex items-center justify-end gap-4 font-mono-data text-xs text-[#F8FAFC]">
            <span>{weeklyChartData[hoveredPoint].day}:</span>
            <span className="text-[#FCA5A5]">{weeklyChartData[hoveredPoint].checkins} check-ins</span>
            <span className="text-[#FDE68A]">{weeklyChartData[hoveredPoint].trials} trials</span>
          </div>
        )}
      </div>

      {/* Leads Table */}
      <div className="liquid-glass mb-6 rounded-[1.75rem] p-5 pb-6 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-[#F8FAFC]">
              Trial Bookings & Leads
            </h2>
            <p className="text-xs text-[#CBD5E1]/80">
              Showing {filteredLeads.length} of {leads.length} records
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CBD5E1]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, goal..."
                aria-label="Search trial bookings and leads"
                className="liquid-glass-inset min-h-[42px] w-full sm:w-56 rounded-full pl-9 pr-4 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#EF4444] focus:outline-none"
              />
            </div>

            <div className="liquid-glass-inset flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full p-1">
              {(["All", "New", "Contacted", "Joined"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`min-h-[34px] rounded-full px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    statusFilter === tab ? "bg-[#DC2626] text-white" : "text-[#CBD5E1] hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/12 bg-black/25 pb-2">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/12 text-[#CBD5E1]">
                <th className="px-4 py-3 font-medium">Member / Lead</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Program & Slot</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#CBD5E1]">
                    No trial bookings match your current filter.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/[0.04]">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#F8FAFC]">{lead.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#CBD5E1]/70">
                        {new Date(lead.createdAt).toLocaleDateString("en-PK", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono-data text-[#E2E8F0]">{lead.phone}</td>
                    <td className="px-4 py-3.5">
                      <p className="text-[#F8FAFC]">{lead.goal}</p>
                      <p className="mt-0.5 text-[11px] text-[#CBD5E1]/75">{lead.time}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[#E2E8F0]">{lead.source}</td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Change status for ${lead.name}`}
                        value={lead.status}
                        onChange={(e) => onChangeStatus(lead.id, e.target.value as LeadStatus)}
                        className={`min-h-[34px] rounded-full border px-3 text-[11px] font-semibold focus:outline-none cursor-pointer ${STATUS_STYLES[lead.status]}`}
                      >
                        <option value="New" className="bg-[#120C10] text-[#F8FAFC]">New</option>
                        <option value="Contacted" className="bg-[#120C10] text-[#F8FAFC]">Contacted</option>
                        <option value="Joined" className="bg-[#120C10] text-[#F8FAFC]">Joined</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={buildLeadWhatsAppLink(lead)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="spring-press inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#22C55E]/40 bg-[#16A34A]/22 px-3 text-[11px] font-semibold text-[#BBF7D0] hover:bg-[#16A34A]/35 whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteLead(lead.id)}
                          aria-label={`Delete lead ${lead.name}`}
                          className="spring-press inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#CBD5E1] hover:border-[#EF4444]/45 hover:text-[#FECACA] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
