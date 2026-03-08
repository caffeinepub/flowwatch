import { BottomNav, type Tab } from "@/components/BottomNav";
import { MindfulPause } from "@/components/MindfulPause";
import { SessionTimer } from "@/components/SessionTimer";
import { Toaster } from "@/components/ui/sonner";
import { useMindfulSession } from "@/hooks/useMindfulSession";
import { ExplorePage } from "@/pages/ExplorePage";
import { FeedPage } from "@/pages/FeedPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { UploadPage } from "@/pages/UploadPage";
import { Leaf } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const YEAR = new Date().getFullYear();

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("feed");
  const mindful = useMindfulSession();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "oklch(var(--background))" }}
    >
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-30"
        style={{
          background: "oklch(0.99 0.004 80 / 0.92)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid oklch(0.88 0.018 80)",
        }}
      >
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "oklch(0.48 0.09 165 / 0.15)" }}
            >
              <Leaf size={16} style={{ color: "oklch(0.48 0.09 165)" }} />
            </div>
            <span className="font-display font-semibold text-foreground text-base tracking-tight">
              FlowWatch
            </span>
          </div>

          {/* Session timer + progress */}
          <SessionTimer
            sessionTime={mindful.sessionTime}
            watchedCount={mindful.watchedCount}
            dailyLimit={mindful.dailyLimit}
          />
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 pt-5 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === "feed" && (
            <motion.div
              key="feed"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <FeedPage mindful={mindful} />
            </motion.div>
          )}
          {activeTab === "explore" && (
            <motion.div
              key="explore"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <ExplorePage />
            </motion.div>
          )}
          {activeTab === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <UploadPage />
            </motion.div>
          )}
          {activeTab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <ProfilePage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ── Footer ── */}
      <footer className="max-w-lg mx-auto w-full px-4 pb-28 pt-2 text-center">
        <p className="text-xs font-body text-muted-foreground/60">
          © {YEAR}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-muted-foreground transition-colors"
          >
            Built with ♥ using caffeine.ai
          </a>
        </p>
      </footer>

      {/* ── Bottom navigation ── */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* ── Mindful pause overlay ── */}
      <AnimatePresence>
        {mindful.showMindfulPause && (
          <MindfulPause onDismiss={mindful.dismissPause} autoSkipAfter={12} />
        )}
      </AnimatePresence>

      <Toaster position="top-center" />
    </div>
  );
}
