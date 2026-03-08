import { Clock } from "lucide-react";

interface SessionTimerProps {
  sessionTime: string;
  watchedCount: number;
  dailyLimit: number;
  className?: string;
}

export function SessionTimer({
  sessionTime,
  watchedCount,
  dailyLimit,
  className = "",
}: SessionTimerProps) {
  const progress = Math.min((watchedCount / dailyLimit) * 100, 100);

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Timer */}
      <div className="flex items-center gap-1.5 text-xs font-body text-muted-foreground">
        <Clock size={13} />
        <span className="tabular-nums">{sessionTime}</span>
      </div>
      {/* Progress pill */}
      <div
        className="hidden sm:flex items-center gap-2"
        title={`${watchedCount} / ${dailyLimit} videos today`}
      >
        <div
          className="h-1.5 rounded-full overflow-hidden"
          style={{ width: 56, background: "oklch(0.88 0.018 80)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                progress >= 90 ? "oklch(0.62 0.12 45)" : "oklch(0.48 0.09 165)",
            }}
          />
        </div>
        <span className="text-xs font-body text-muted-foreground tabular-nums">
          {watchedCount}/{dailyLimit}
        </span>
      </div>
    </div>
  );
}
