import { Button } from "@/components/ui/button";
import { Wind } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

interface MindfulPauseProps {
  onDismiss: () => void;
  autoSkipAfter?: number; // seconds
}

export function MindfulPause({
  onDismiss,
  autoSkipAfter = 10,
}: MindfulPauseProps) {
  const [countdown, setCountdown] = useState(autoSkipAfter);

  useEffect(() => {
    if (countdown <= 0) {
      onDismiss();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, onDismiss]);

  return (
    <AnimatePresence>
      <motion.div
        key="mindful-pause"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center"
        style={{
          background: "oklch(0.15 0.018 165 / 0.97)",
          backdropFilter: "blur(8px)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        data-ocid="mindful_pause.modal"
        aria-label="Mindful breathing pause"
      >
        {/* Outer pulse ring */}
        <div
          className="relative flex items-center justify-center"
          style={{ width: 240, height: 240 }}
        >
          {/* Expanding ring */}
          <div
            className="breathe-ring absolute rounded-full"
            style={{
              width: 180,
              height: 180,
              background: "oklch(0.75 0.09 165 / 0.25)",
            }}
          />
          {/* Outer breathing circle */}
          <div
            className="breathe-outer absolute rounded-full flex items-center justify-center"
            style={{
              width: 160,
              height: 160,
              background: "oklch(0.48 0.09 165 / 0.3)",
            }}
          >
            {/* Inner breathing circle */}
            <div
              className="breathe-inner rounded-full flex items-center justify-center"
              style={{
                width: 100,
                height: 100,
                background: "oklch(0.62 0.09 165 / 0.55)",
              }}
            >
              <Wind className="text-white/80" size={28} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        {/* Breathe text */}
        <div className="mt-10 h-8 flex items-center justify-center relative">
          <span
            className="breathe-in-text absolute text-lg font-body font-medium"
            style={{ color: "oklch(0.88 0.04 165)", letterSpacing: "0.12em" }}
          >
            Breathe in
          </span>
          <span
            className="breathe-out-text absolute text-lg font-body font-medium"
            style={{ color: "oklch(0.88 0.04 165)", letterSpacing: "0.12em" }}
          >
            Breathe out
          </span>
        </div>

        <p
          className="mt-4 text-sm font-body text-center max-w-xs"
          style={{ color: "oklch(0.7 0.04 165)" }}
        >
          Take a gentle pause. The next video is waiting whenever you're ready.
        </p>

        {/* Controls */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <Button
            variant="outline"
            className="px-8 border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white font-body"
            onClick={onDismiss}
            data-ocid="mindful_pause.close_button"
          >
            Continue ({countdown}s)
          </Button>
          <p className="text-xs" style={{ color: "oklch(0.55 0.04 165)" }}>
            Auto-continues in {countdown} seconds
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
