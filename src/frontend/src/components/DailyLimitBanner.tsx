import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { AlertCircle, Settings, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface DailyLimitBannerProps {
  watchedCount: number;
  dailyLimit: number;
  isAtLimit: boolean;
  isNearLimit: boolean;
  onSetLimit: (limit: number) => void;
  remainingVideos: number;
}

export function DailyLimitBanner({
  watchedCount,
  dailyLimit,
  isAtLimit,
  isNearLimit,
  onSetLimit,
  remainingVideos,
}: DailyLimitBannerProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [newLimit, setNewLimit] = useState(dailyLimit);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed && !isAtLimit) return null;
  if (!isNearLimit && !isAtLimit) return null;

  const handleSaveLimit = () => {
    onSetLimit(newLimit);
    setShowSettings(false);
  };

  return (
    <>
      <AnimatePresence>
        {(isNearLimit || isAtLimit) && !dismissed && (
          <motion.div
            key="limit-banner"
            className="rounded-xl p-4 mb-4 flex items-start gap-3"
            style={{
              background: isAtLimit
                ? "oklch(0.95 0.06 45 / 0.85)"
                : "oklch(0.97 0.03 80 / 0.9)",
              border: `1px solid ${isAtLimit ? "oklch(0.62 0.12 45 / 0.4)" : "oklch(0.82 0.04 80)"}`,
            }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            data-ocid="feed.warning.panel"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
              style={{
                color: isAtLimit
                  ? "oklch(0.52 0.14 45)"
                  : "oklch(0.52 0.06 80)",
              }}
            />
            <div className="flex-1 min-w-0">
              {isAtLimit ? (
                <>
                  <p className="text-sm font-body font-semibold text-foreground">
                    You've reached your daily limit of {dailyLimit} videos
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-body">
                    Wonderful work being mindful today. Come back tomorrow, or
                    adjust your limit.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-body font-semibold text-foreground">
                    {watchedCount} / {dailyLimit} videos watched today
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-body">
                    {remainingVideos} video{remainingVideos !== 1 ? "s" : ""}{" "}
                    remaining in your daily limit.
                  </p>
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs font-body gap-1"
                onClick={() => setShowSettings(true)}
                data-ocid="feed.limit.edit_button"
              >
                <Settings size={13} />
                Adjust
              </Button>
              {!isAtLimit && (
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Dismiss"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-sm" data-ocid="limit_settings.dialog">
          <DialogHeader>
            <DialogTitle className="font-display">
              Daily Video Limit
            </DialogTitle>
            <DialogDescription className="font-body text-sm">
              Choose how many videos you'd like to watch each day. A mindful
              number is between 10 and 30.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-5">
            <div className="space-y-3">
              <Label className="font-body text-sm font-medium">
                Daily limit:{" "}
                <span className="text-primary font-semibold">
                  {newLimit} videos
                </span>
              </Label>
              <Slider
                min={5}
                max={50}
                step={5}
                value={[newLimit]}
                onValueChange={([v]) => setNewLimit(v)}
                className="w-full"
                data-ocid="limit_settings.select"
              />
              <div className="flex justify-between text-xs text-muted-foreground font-body">
                <span>5 (mindful)</span>
                <span>50 (relaxed)</span>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowSettings(false)}
              className="font-body"
              data-ocid="limit_settings.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveLimit}
              className="font-body"
              data-ocid="limit_settings.save_button"
            >
              Save limit
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
