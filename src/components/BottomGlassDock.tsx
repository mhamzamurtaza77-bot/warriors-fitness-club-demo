import React from "react";
import { Building2, Home, Lock, Ticket, Unlock } from "lucide-react";

export type AppTab = "home" | "facilities" | "trial" | "owner";

interface BottomGlassDockProps {
  activeTab: AppTab;
  ownerUnlocked: boolean;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomGlassDock: React.FC<BottomGlassDockProps> = ({
  activeTab,
  ownerUnlocked,
  onSelectTab,
}) => {
  const items: {
    id: AppTab;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: "home", label: "Home", icon: <Home className="h-[19px] w-[19px]" /> },
    { id: "facilities", label: "Facilities", icon: <Building2 className="h-[19px] w-[19px]" /> },
    { id: "trial", label: "Free Trial", icon: <Ticket className="h-[19px] w-[19px]" /> },
    {
      id: "owner",
      label: "Owner",
      icon: ownerUnlocked ? (
        <Unlock className="h-[19px] w-[19px]" />
      ) : (
        <Lock className="h-[19px] w-[19px]" />
      ),
    },
  ];

  return (
    <div
      className="pointer-events-none fixed bottom-0 left-0 right-0 z-40 flex justify-center px-3 pb-3"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <nav
        aria-label="App navigation"
        className="pointer-events-auto liquid-glass-dock grid w-full max-w-[440px] grid-cols-4 items-center gap-1 rounded-full p-1.5"
      >
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? "page" : undefined}
              className={`spring-press flex min-h-[48px] flex-col items-center justify-center rounded-full px-2 py-1 text-[11px] font-semibold tracking-tight whitespace-nowrap cursor-pointer ${
                active
                  ? "bg-gradient-to-b from-[#EF4444] to-[#B91C1C] text-white shadow-[0_8px_24px_-6px_rgba(220,38,38,0.75),inset_0_1px_1px_rgba(255,255,255,0.45)]"
                  : "text-[#E2E8F0]/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="mt-0.5 leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
