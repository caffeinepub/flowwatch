import { useAuth } from "@/auth";
import type { VideoSummary } from "@/backend.d";
import { VideoCard } from "@/components/VideoCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MOCK_CATEGORIES, MOCK_VIDEOS } from "@/data/mockVideos";
import {
  useToggleLike,
  useToggleSave,
  useUserSavedVideoIds,
  useVideosByCategory,
} from "@/hooks/useQueries";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

const CATEGORY_ICONS: Record<string, string> = {
  Education: "📚",
  Comedy: "😄",
  Art: "🎨",
  Nature: "🌿",
  Music: "🎵",
  Cooking: "🍳",
  Fitness: "🏃",
  Travel: "✈️",
};

const CATEGORY_HUES: Record<string, number> = {
  Education: 240,
  Comedy: 65,
  Art: 290,
  Nature: 145,
  Music: 330,
  Cooking: 40,
  Fitness: 175,
  Travel: 210,
};

interface CategoryGridProps {
  categories: string[];
  onSelect: (cat: string) => void;
}

function CategoryGrid({ categories, onSelect }: CategoryGridProps) {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      data-ocid="explore.list"
    >
      {categories.map((cat, i) => {
        const hue = CATEGORY_HUES[cat] ?? 180;
        return (
          <motion.button
            key={cat}
            className="rounded-xl p-5 flex flex-col items-center gap-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{
              background: `oklch(0.94 0.05 ${hue} / 0.4)`,
              border: `1px solid oklch(0.82 0.06 ${hue} / 0.4)`,
            }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.04 }}
            onClick={() => onSelect(cat)}
            data-ocid={`explore.item.${i + 1}`}
          >
            <span className="text-3xl" role="img" aria-label={cat}>
              {CATEGORY_ICONS[cat] ?? "🎬"}
            </span>
            <span className="text-sm font-body font-semibold text-foreground">
              {cat}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

interface CategoryVideosProps {
  category: string;
  onBack: () => void;
}

function CategoryVideos({ category, onBack }: CategoryVideosProps) {
  const { isLoggedIn } = useAuth();
  const [pageIndex, setPageIndex] = useState(0n);
  const [allVideos, setAllVideos] = useState<VideoSummary[]>([]);
  const { data: page, isLoading } = useVideosByCategory(category, pageIndex);
  const { data: savedIds = [] } = useUserSavedVideoIds();
  const toggleLike = useToggleLike();
  const toggleSave = useToggleSave();
  const savedSet = useMemo(() => new Set(savedIds.map(String)), [savedIds]);

  const serverVideos = page?.videos ?? [];
  const mockForCategory = MOCK_VIDEOS.filter((v) => v.categoryTag === category);
  const displayVideos =
    serverVideos.length > 0
      ? allVideos.length > 0
        ? allVideos
        : serverVideos
      : !isLoading
        ? mockForCategory
        : [];

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-1.5 font-body -ml-1"
          data-ocid="explore.back.button"
        >
          <ArrowLeft size={16} />
          Back
        </Button>
        <h2 className="font-display text-lg font-semibold text-foreground">
          {CATEGORY_ICONS[category]} {category}
        </h2>
      </div>

      {isLoading && allVideos.length === 0 && (
        <div className="space-y-4" data-ocid="explore.loading_state">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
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
      )}

      <div className="space-y-4">
        {displayVideos.map((video, i) => (
          <VideoCard
            key={video.id.toString()}
            video={video}
            index={i}
            isSaved={savedSet.has(video.id.toString())}
            isLoggedIn={isLoggedIn}
            onLike={(id) => toggleLike.mutate(id)}
            onSave={(id) => toggleSave.mutate(id)}
            data-ocid={`explore.item.${i + 1}`}
          />
        ))}
      </div>

      {displayVideos.length === 0 && !isLoading && (
        <div
          className="text-center py-16 bg-card rounded-xl shadow-card"
          data-ocid="explore.empty_state"
        >
          <p className="text-muted-foreground font-body">
            No videos in {category} yet.
          </p>
        </div>
      )}

      {page?.nextPageIndex !== undefined && page.nextPageIndex !== null && (
        <div className="flex justify-center pt-4 pb-6">
          <Button
            variant="outline"
            onClick={() => {
              setAllVideos((prev) => {
                const ids = new Set(prev.map((v) => v.id.toString()));
                const news = serverVideos.filter(
                  (v) => !ids.has(v.id.toString()),
                );
                return [...prev, ...news];
              });
              setPageIndex(page.nextPageIndex!);
            }}
            disabled={isLoading}
            className="font-body gap-2"
            data-ocid="explore.pagination_next"
          >
            {isLoading ? <Loader2 size={14} className="animate-spin" /> : null}
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}

export function ExplorePage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <AnimatePresence mode="wait">
      {selectedCategory ? (
        <motion.div
          key={selectedCategory}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.25 }}
        >
          <CategoryVideos
            category={selectedCategory}
            onBack={() => setSelectedCategory(null)}
          />
        </motion.div>
      ) : (
        <motion.div
          key="grid"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 12 }}
          transition={{ duration: 0.25 }}
        >
          <h2 className="font-display text-xl font-semibold text-foreground mb-5">
            Explore Topics
          </h2>
          <CategoryGrid
            categories={MOCK_CATEGORIES}
            onSelect={setSelectedCategory}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
