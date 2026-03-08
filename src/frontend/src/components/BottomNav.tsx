import { cn } from "@/lib/utils";
import { Compass, Home, PlusSquare, User } from "lucide-react";

type Tab = "feed" | "explore" | "upload" | "profile";

const TABS: { id: Tab; icon: typeof Home; label: string }[] = [
  { id: "feed", icon: Home, label: "Feed" },
  { id: "explore", icon: Compass, label: "Explore" },
  { id: "upload", icon: PlusSquare, label: "Upload" },
  { id: "profile", icon: User, label: "Profile" },
];

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40"
      style={{
        background: "oklch(0.99 0.004 80 / 0.95)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid oklch(0.88 0.018 80)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
      aria-label="Main navigation"
    >
      <div className="flex items-stretch max-w-lg mx-auto">
        {TABS.map(({ id, icon: Icon, label }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-all duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
              onClick={() => onTabChange(id)}
              aria-current={isActive ? "page" : undefined}
              data-ocid={`nav.${id}.link`}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.2 : 1.8}
                className="transition-transform duration-200"
                style={{ transform: isActive ? "scale(1.1)" : "scale(1)" }}
              />
              <span
                className="text-[10px] font-body font-medium tracking-wide"
                style={{ letterSpacing: "0.04em" }}
              >
                {label}
              </span>
              {isActive && (
                <div
                  className="absolute bottom-0 w-6 h-0.5 rounded-full"
                  style={{ background: "oklch(0.48 0.09 165)" }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export type { Tab };
