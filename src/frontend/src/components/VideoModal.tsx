import type { VideoSummary } from "@/backend.d";
import { cn } from "@/lib/utils";
import { Bookmark, Heart, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

function isYouTubeUrl(url: string) {
  return url.includes("youtube.com/embed") || url.includes("youtu.be");
}

interface VideoModalProps {
  video: VideoSummary | null;
  isOpen: boolean;
  onClose: () => void;
  liked: boolean;
  likeCount: number;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
  isLoggedIn: boolean;
}

export function VideoModal({
  video,
  isOpen,
  onClose,
  liked,
  likeCount,
  saved,
  onLike,
  onSave,
  isLoggedIn,
}: VideoModalProps) {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Prevent background scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const embedUrl = video
    ? isYouTubeUrl(video.videoUrl)
      ? video.videoUrl
      : null
    : null;

  const creatorLabel = video
    ? video.creator.isAnonymous()
      ? "@mindfulreel"
      : `@${video.creator.toString().slice(0, 8)}`
    : "";

  const modal = (
    <AnimatePresence>
      {isOpen && video && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          data-ocid="video.modal"
          aria-label={video.title}
        >
          {/* Slide-up video container */}
          <motion.div
            className="relative w-full h-full flex flex-col"
            initial={{ y: "6%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "6%", opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* Video fills entire screen */}
            <div className="absolute inset-0 flex items-center justify-center bg-black">
              {embedUrl ? (
                <iframe
                  className="w-full h-full"
                  src={`${embedUrl}?autoplay=1&rel=0&modestbranding=1`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  style={{ border: "none" }}
                />
              ) : (
                <video
                  className="w-full h-full object-contain"
                  src={video.videoUrl}
                  controls
                  autoPlay
                  playsInline
                >
                  <track kind="captions" />
                </video>
              )}
            </div>

            {/* Top gradient overlay for close button */}
            <div
              className="absolute top-0 inset-x-0 h-28 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, transparent 100%)",
              }}
            />

            {/* Bottom gradient overlay for info */}
            <div
              className="absolute bottom-0 inset-x-0 h-40 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)",
              }}
            />

            {/* Close button — top right */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              aria-label="Close video"
              data-ocid="video.close_button"
            >
              <X size={22} strokeWidth={2.5} />
            </button>

            {/* Bottom-left: title + creator */}
            <div className="absolute bottom-6 left-4 right-20 z-10 pointer-events-none">
              <p className="text-white/70 text-xs font-medium tracking-wide mb-1">
                {creatorLabel}
              </p>
              <h2 className="text-white text-base font-semibold leading-snug line-clamp-3 drop-shadow-sm">
                {video.title}
              </h2>
            </div>

            {/* Right side: like + save actions */}
            <div className="absolute bottom-6 right-3 z-10 flex flex-col items-center gap-5">
              {/* Like */}
              <button
                type="button"
                onClick={onLike}
                disabled={!isLoggedIn}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none",
                  liked ? "text-red-400" : "text-white",
                )}
                aria-label={liked ? "Unlike" : "Like"}
                title={isLoggedIn ? undefined : "Sign in to like"}
                data-ocid="video.toggle"
              >
                <motion.div
                  whileTap={{ scale: 1.35 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                >
                  <Heart
                    size={28}
                    strokeWidth={1.8}
                    fill={liked ? "currentColor" : "none"}
                    className="drop-shadow-sm"
                  />
                </motion.div>
                <span className="text-xs font-semibold text-white/90 drop-shadow-sm">
                  {likeCount.toLocaleString()}
                </span>
              </button>

              {/* Save */}
              <button
                type="button"
                onClick={onSave}
                disabled={!isLoggedIn}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none",
                  saved ? "text-sky-300" : "text-white",
                )}
                aria-label={saved ? "Remove bookmark" : "Save"}
                title={isLoggedIn ? undefined : "Sign in to save"}
                data-ocid="video.secondary_button"
              >
                <motion.div
                  whileTap={{ scale: 1.35 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                >
                  <Bookmark
                    size={26}
                    strokeWidth={1.8}
                    fill={saved ? "currentColor" : "none"}
                    className="drop-shadow-sm"
                  />
                </motion.div>
                <span className="text-xs font-semibold text-white/90 drop-shadow-sm">
                  Save
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
}
