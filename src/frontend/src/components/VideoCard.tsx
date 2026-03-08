import type { VideoSummary } from "@/backend.d";
import { VideoModal } from "@/components/VideoModal";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Bookmark, Heart, Play } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const CATEGORY_COLORS: Record<string, string> = {
  Education: "bg-blue-100 text-blue-800 border-blue-200",
  Comedy: "bg-yellow-100 text-yellow-800 border-yellow-200",
  Art: "bg-purple-100 text-purple-800 border-purple-200",
  Nature: "bg-green-100 text-green-800 border-green-200",
  Music: "bg-pink-100 text-pink-800 border-pink-200",
  Cooking: "bg-orange-100 text-orange-800 border-orange-200",
  Fitness: "bg-teal-100 text-teal-800 border-teal-200",
  Travel: "bg-sky-100 text-sky-800 border-sky-200",
};

function getCategoryClass(tag: string): string {
  return (
    CATEGORY_COLORS[tag] ??
    "bg-secondary text-secondary-foreground border-border"
  );
}

interface VideoCardProps {
  video: VideoSummary;
  index: number;
  isSaved?: boolean;
  onLike?: (id: bigint) => void;
  onSave?: (id: bigint) => void;
  isLoggedIn?: boolean;
  "data-ocid"?: string;
}

export function VideoCard({
  video,
  index,
  isSaved = false,
  onLike,
  onSave,
  isLoggedIn = false,
  "data-ocid": dataOcid,
}: VideoCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Number(video.likeCount));
  const [saved, setSaved] = useState(isSaved);

  const handleLike = () => {
    if (!isLoggedIn) return;
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c) => (newLiked ? c + 1 : c - 1));
    onLike?.(video.id);
  };

  const handleSave = () => {
    if (!isLoggedIn) return;
    setSaved((s) => !s);
    onSave?.(video.id);
  };

  return (
    <>
      <motion.article
        className="video-card bg-card rounded-xl overflow-hidden shadow-card"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.06 }}
        data-ocid={dataOcid}
      >
        {/* Video thumbnail / play area */}
        <div className="relative bg-foreground/5 aspect-video">
          {/* Gradient tint */}
          <div
            className="absolute inset-0"
            style={{
              background: `oklch(0.45 0.06 ${(Number(video.id) * 47 + 100) % 360} / 0.15)`,
            }}
          />

          {/* Play button */}
          <button
            type="button"
            className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setModalOpen(true)}
            aria-label={`Play ${video.title} fullscreen`}
            data-ocid="video.primary_button"
          >
            <div className="relative z-10 w-14 h-14 rounded-full bg-card/90 shadow-card flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <Play className="w-6 h-6 text-foreground fill-foreground ml-0.5" />
            </div>
            <span className="relative z-10 text-xs font-body text-muted-foreground/80">
              Tap to watch
            </span>
          </button>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-semibold text-foreground text-base leading-snug line-clamp-2 mb-1">
                {video.title}
              </h3>
              <p className="text-xs text-muted-foreground font-body mb-2 line-clamp-2">
                {video.description}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs font-body font-medium px-2 py-0.5",
                    getCategoryClass(video.categoryTag),
                  )}
                >
                  {video.categoryTag}
                </Badge>
                <span className="text-xs text-muted-foreground font-body">
                  @
                  {video.creator.isAnonymous()
                    ? "mindfulreel"
                    : video.creator.toString().slice(0, 8)}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2 shrink-0 items-center">
              <button
                type="button"
                onClick={handleLike}
                disabled={!isLoggedIn}
                className={cn(
                  "flex flex-col items-center gap-0.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
                  liked
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label={liked ? "Unlike" : "Like"}
                title={isLoggedIn ? undefined : "Sign in to like"}
              >
                <Heart
                  size={20}
                  className="transition-transform active:scale-125"
                  fill={liked ? "currentColor" : "none"}
                />
                <span className="text-xs font-body">
                  {likeCount.toLocaleString()}
                </span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!isLoggedIn}
                className={cn(
                  "flex flex-col items-center gap-0.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
                  saved
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label={saved ? "Remove bookmark" : "Bookmark"}
                title={isLoggedIn ? undefined : "Sign in to save"}
              >
                <Bookmark
                  size={20}
                  className="transition-transform active:scale-110"
                  fill={saved ? "currentColor" : "none"}
                />
              </button>
            </div>
          </div>
        </div>
      </motion.article>

      {/* Fullscreen modal — rendered via portal to document.body */}
      <VideoModal
        video={video}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        liked={liked}
        likeCount={likeCount}
        saved={saved}
        onLike={handleLike}
        onSave={handleSave}
        isLoggedIn={isLoggedIn}
      />
    </>
  );
}
