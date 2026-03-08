/**
 * Manages anti-addiction features:
 * - Daily video limit (tracked in localStorage)
 * - "Mindful pause" every 5 videos
 * - Session timer
 */
import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY_COUNT = "mindfulreel_daily_count";
const STORAGE_KEY_DATE = "mindfulreel_date";
const STORAGE_KEY_LIMIT = "mindfulreel_daily_limit";

const DEFAULT_DAILY_LIMIT = 20;
const PAUSE_EVERY = 5;

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function getStoredCount(): number {
  const storedDate = localStorage.getItem(STORAGE_KEY_DATE);
  const today = getTodayStr();
  if (storedDate !== today) {
    localStorage.setItem(STORAGE_KEY_DATE, today);
    localStorage.setItem(STORAGE_KEY_COUNT, "0");
    return 0;
  }
  return Number.parseInt(localStorage.getItem(STORAGE_KEY_COUNT) ?? "0", 10);
}

function getStoredLimit(): number {
  return Number.parseInt(
    localStorage.getItem(STORAGE_KEY_LIMIT) ?? String(DEFAULT_DAILY_LIMIT),
    10,
  );
}

export function useMindfulSession() {
  const [watchedCount, setWatchedCount] = useState(getStoredCount);
  const [dailyLimit, setDailyLimitState] = useState(getStoredLimit);
  const [showMindfulPause, setShowMindfulPause] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const pendingAfterPause = useRef<(() => void) | null>(null);

  /* Session timer */
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const sessionTime = (() => {
    const h = Math.floor(sessionSeconds / 3600);
    const m = Math.floor((sessionSeconds % 3600) / 60);
    const s = sessionSeconds % 60;
    if (h > 0) {
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  })();

  const setDailyLimit = useCallback((newLimit: number) => {
    localStorage.setItem(STORAGE_KEY_LIMIT, String(newLimit));
    setDailyLimitState(newLimit);
  }, []);

  /**
   * Call when user views a new video.
   * Returns true if video should be shown, false if daily limit reached.
   * May trigger mindful pause overlay.
   */
  const recordVideoView = useCallback(
    (onReady: () => void): boolean => {
      const current = getStoredCount();

      if (current >= dailyLimit) {
        return false;
      }

      const newCount = current + 1;
      localStorage.setItem(STORAGE_KEY_COUNT, String(newCount));
      setWatchedCount(newCount);

      // Check if we need a mindful pause (every PAUSE_EVERY videos)
      if (newCount % PAUSE_EVERY === 0) {
        pendingAfterPause.current = onReady;
        setShowMindfulPause(true);
      } else {
        onReady();
      }

      return true;
    },
    [dailyLimit],
  );

  const dismissPause = useCallback(() => {
    setShowMindfulPause(false);
    const cb = pendingAfterPause.current;
    pendingAfterPause.current = null;
    cb?.();
  }, []);

  const isNearLimit =
    watchedCount >= dailyLimit - 5 && watchedCount < dailyLimit;
  const isAtLimit = watchedCount >= dailyLimit;

  return {
    watchedCount,
    dailyLimit,
    setDailyLimit,
    showMindfulPause,
    dismissPause,
    recordVideoView,
    sessionTime,
    sessionSeconds,
    isNearLimit,
    isAtLimit,
    remainingVideos: Math.max(0, dailyLimit - watchedCount),
  };
}
