import { useAuth } from "@/auth";
import type { VideoSummary } from "@/backend.d";
import { DailyLimitBanner } from "@/components/DailyLimitBanner";
import { HeroBanner } from "@/components/HeroBanner";
import { VideoCard } from "@/components/VideoCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MOCK_VIDEOS } from "@/data/mockVideos";
import type { useMindfulSession } from "@/hooks/useMindfulSession";
import {
  useToggleLike,
  useToggleSave,
  useUserSavedVideoIds,
  useVideos,
} from "@/hooks/useQueries";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useMemo, useState } from "react";

const PAGE_SIZE = 10;

const SKELETON_IDS = ["sk-0", "sk-1", "sk-2"];

interface FeedPageProps {
  mindful: ReturnType<typeof useMindfulSession>;
}

export function FeedPage({ mindful }: FeedPageProps) {
  const { isLoggedIn } = useAuth();
  const [pageIndex, setPageIndex] = useState(0n);
  const [allVideos, setAllVideos] = useState<VideoSummary[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const { data: page, isLoading } = useVideos(pageIndex);
  const { data: savedIds = [] } = useUserSavedVideoIds();
  const toggleLike = useToggleLike();
  const toggleSave = useToggleSave();

  const savedSet = useMemo(() => new Set(savedIds.map(String)), [savedIds]);

  // Merge server data with mock data
  const serverVideos = page?.videos ?? [];
  const totalServer = Number(page?.totalCount ?? 0);

  // Use mock videos if server has none
  const sourceVideos: VideoSummary[] = useMemo(() => {
    if (serverVideos.length > 0) return serverVideos;
    if (!isLoading) return MOCK_VIDEOS;
    return [];
  }, [serverVideos, isLoading]);

  // Build displayed list
  const displayedVideos = useMemo(() => {
    if (serverVideos.length > 0) return allVideos;
    return MOCK_VIDEOS;
  }, [serverVideos.length, allVideos]);

  // When server page loads, accumulate
  const handleLoadMore = useCallback(() => {
    if (serverVideos.length > 0) {
      setAllVideos((prev) => {
        const existingIds = new Set(prev.map((v) => v.id.toString()));
        const newOnes = sourceVideos.filter(
          (v) => !existingIds.has(v.id.toString()),
        );
        return [...prev, ...newOnes];
      });
    }

    const nextPageIndex = page?.nextPageIndex;
    if (nextPageIndex !== undefined && nextPageIndex !== null) {
      setPageIndex(nextPageIndex);
    } else if (totalServer <= (Number(pageIndex) + 1) * PAGE_SIZE) {
      setHasMore(false);
    }
  }, [
    page?.nextPageIndex,
    pageIndex,
    sourceVideos,
    serverVideos.length,
    totalServer,
  ]);

  // Handle "view" of a video -- triggers mindful pause every 5 vids
  const [readyVideos, setReadyVideos] = useState<Set<string>>(new Set());

  const handleVideoView = useCallback(
    (videoId: bigint) => {
      const key = videoId.toString();
      if (readyVideos.has(key)) return;
      mindful.recordVideoView(() => {
        setReadyVideos((prev) => new Set([...prev, key]));
      });
    },
    [readyVideos, mindful],
  );

  const finalVideos =
    serverVideos.length > 0
      ? allVideos.length > 0
        ? allVideos
        : sourceVideos
      : displayedVideos;

  if (isLoading && allVideos.length === 0) {
    return (
      <div className="space-y-4" data-ocid="feed.loading_state">
        <HeroBanner />
        {SKELETON_IDS.map((id) => (
          <div
            key={id}
            className="rounded-xl overflow-hidden bg-card shadow-card"
          >
            <Skeleton className="aspect-video w-full" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <HeroBanner />
      <DailyLimitBanner
        watchedCount={mindful.watchedCount}
        dailyLimit={mindful.dailyLimit}
        isAtLimit={mindful.isAtLimit}
        isNearLimit={mindful.isNearLimit}
        onSetLimit={mindful.setDailyLimit}
        remainingVideos={mindful.remainingVideos}
      />

      {mindful.isAtLimit ? (
        <motion.div
          className="text-center py-16 px-6 bg-card rounded-xl shadow-card"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          data-ocid="feed.limit.panel"
        >
          <div
            className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center text-3xl"
            style={{ background: "oklch(0.62 0.12 45 / 0.12)" }}
          >
            🌿
          </div>
          <h2 className="font-display text-xl font-semibold text-foreground mb-2">
            That's a wrap for today
          </h2>
          <p className="text-sm font-body text-muted-foreground max-w-xs mx-auto mb-6">
            You've watched {mindful.watchedCount} videos today. Your mind thanks
            you for pausing. Come back tomorrow with fresh eyes.
          </p>
          <Button
            variant="outline"
            onClick={() => mindful.setDailyLimit(mindful.dailyLimit + 10)}
            className="font-body text-sm"
            data-ocid="feed.limit.extend_button"
          >
            Add 10 more videos for today
          </Button>
        </motion.div>
      ) : (
        <>
          <div className="space-y-4" data-ocid="feed.list">
            {finalVideos.map((video, i) => (
              <VideoCard
                key={video.id.toString()}
                video={video}
                index={i}
                isSaved={savedSet.has(video.id.toString())}
                isLoggedIn={isLoggedIn}
                onLike={(id) => {
                  handleVideoView(id);
                  toggleLike.mutate(id);
                }}
                onSave={(id) => toggleSave.mutate(id)}
                data-ocid={`feed.item.${i + 1}`}
              />
            ))}
          </div>

          {finalVideos.length === 0 && !isLoading && (
            <div
              className="text-center py-16 bg-card rounded-xl shadow-card"
              data-ocid="feed.empty_state"
            >
              <p className="text-muted-foreground font-body">
                No videos yet. Be the first to share something mindful!
              </p>
            </div>
          )}

          {/* Load more */}
          {hasMore && serverVideos.length > 0 && !mindful.isAtLimit && (
            <div className="flex justify-center pt-2 pb-6">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                disabled={isLoading}
                className="font-body gap-2 px-8"
                data-ocid="feed.pagination_next"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Load more videos"
                )}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
