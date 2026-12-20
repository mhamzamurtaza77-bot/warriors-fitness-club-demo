import React, { useEffect, useMemo, useState } from "react";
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
  onUnlock: () => void;
  onLock: () => void;
  onChangeStatus: (id: string, status: LeadStatus) => void;
  onDeleteLead: (id: string) => void;
}

function useAnimatedCount(target: number, active: boolean, duration = 750) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    const start = performance.now();
    const startVal = value;
    const diff = target - startVal;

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, active]);

  return value;
}

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: "text-[#FECACA] border-[#EF4444]/45 bg-[#DC2626]/22",
  Contacted: "text-[#FDE68A] border-[#F59E0B]/45 bg-[#D97706]/22",
  Joined: "text-[#BBF7D0] border-[#22C55E]/45 bg-[#16A34A]/22",
};

export const OwnerView: React.FC<OwnerViewProps> = ({
  leads,
  ownerUnlocked,
  onUnlock,
  onLock,
  onChangeStatus,
  onDeleteLead,
}) => {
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
  const activeMembers = useAnimatedCount(342 + joinedCount, ownerUnlocked);
  const trackedTrials = useAnimatedCount(leads.length, ownerUnlocked);
  const biometricCheckIns = useAnimatedCount(1326 + joinedCount * 3, ownerUnlocked);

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

  const chartGeometry = useMemo(() => {
    const w = 680;
    const h = 210;
    const padX = 36;
    const padTop = 24;
    const padBottom = 34;
    const maxCheckins = Math.max(...weeklyChartData.map((d) => d.checkins)) * 1.12;
    const maxTrials = Math.max(...weeklyChartData.map((d) => d.trials)) * 1.25;

    const xAt = (i: number) =>
      padX + (i / Math.max(1, weeklyChartData.length - 1)) * (w - padX * 2);
    const yCheck = (v: number) =>
      padTop + (1 - v / maxCheckins) * (h - padTop - padBottom);
    const yTrial = (v: number) =>
      padTop + (1 - v / maxTrials) * (h - padTop - padBottom);

    const buildSmoothPath = (pts: { x: number; y: number }[]) => {
      if (!pts.length) return "";
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const cx = (prev.x + curr.x) / 2;
        d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
      }
      return d;
    };

    const checkPoints = weeklyChartData.map((d, i) => ({ x: xAt(i), y: yCheck(d.checkins), raw: d }));
    const trialPoints = weeklyChartData.map((d, i) => ({ x: xAt(i), y: yTrial(d.trials), raw: d }));
    const checkPath = buildSmoothPath(checkPoints);
    const checkArea = `${checkPath} L ${checkPoints[checkPoints.length - 1].x} ${h - padBottom} L ${checkPoints[0].x} ${h - padBottom} Z`;
    const trialPath = buildSmoothPath(trialPoints);

    return { w, h, padBottom, checkPoints, trialPoints, checkPath, checkArea, trialPath };
  }, [weeklyChartData]);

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

  if (!ownerUnlocked) {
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
    <div className="animate-view-in mx-auto max-w-[1280px] space-y-5 px-4 pt-20 pb-28 sm:px-6">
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

      {/* 7-day SVG Chart */}
      <div className="liquid-glass rounded-[1.75rem] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-[#F8FAFC]">
              7-Day Check-Ins & Trials
            </h2>
            <p className="text-xs text-[#CBD5E1]/80">
              Open 24 Hours · Sunday through Saturday
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#E2E8F0]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-[#EF4444]" />
              Check-Ins
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-[#FCD34D]" />
              Free Trials
            </span>
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <svg
            viewBox={`0 0 ${chartGeometry.w} ${chartGeometry.h}`}
            className="h-[210px] w-full min-w-[440px]"
            role="img"
            aria-label="7-day biometric check-ins and free trial growth chart"
          >
            <defs>
              <linearGradient id="wfcGlassCrimson" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((ratio) => {
              const y = 24 + ratio * (chartGeometry.h - 24 - chartGeometry.padBottom);
              return (
                <line
                  key={ratio}
                  x1={36}
                  y1={y}
                  x2={chartGeometry.w - 36}
                  y2={y}
                  stroke="rgba(255,255,255,0.1)"
                  strokeDasharray="4 4"
                />
              );
            })}

            <path d={chartGeometry.checkArea} fill="url(#wfcGlassCrimson)" />
            <path d={chartGeometry.checkPath} fill="none" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
            <path d={chartGeometry.trialPath} fill="none" stroke="#FCD34D" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />

            {chartGeometry.checkPoints.map((pt, i) => {
              const trialPt = chartGeometry.trialPoints[i];
              const active = hoveredPoint === i;
              return (
                <g
                  key={pt.raw.day}
                  onMouseEnter={() => setHoveredPoint(i)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  className="cursor-pointer"
                >
                  <rect x={pt.x - 28} y={0} width={56} height={chartGeometry.h} fill="transparent" />
                  <circle cx={pt.x} cy={pt.y} r={active ? 5.5 : 3.5} fill="#EF4444" stroke="#090609" strokeWidth="2" />
                  <circle cx={trialPt.x} cy={trialPt.y} r={active ? 5 : 3} fill="#FCD34D" stroke="#090609" strokeWidth="2" />
                  <text
                    x={pt.x}
                    y={chartGeometry.h - 10}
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

          {hoveredPoint !== null && (
            <div className="mt-1 flex items-center justify-end gap-4 font-mono-data text-xs text-[#F8FAFC]">
              <span>{weeklyChartData[hoveredPoint].day}:</span>
              <span className="text-[#FCA5A5]">{weeklyChartData[hoveredPoint].checkins} check-ins</span>
              <span className="text-[#FDE68A]">{weeklyChartData[hoveredPoint].trials} trials</span>
            </div>
          )}
        </div>
      </div>

      {/* Leads Table */}
      <div className="liquid-glass rounded-[1.75rem] p-5 sm:p-6">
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

        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/12 bg-black/25">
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
