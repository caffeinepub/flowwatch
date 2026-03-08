import type {
  PaginatedVideos,
  UserProfile,
  VideoCreate,
  VideoSummary,
} from "@/backend.d";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

/* ─── Videos ─── */

export function useVideos(pageIndex: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<PaginatedVideos>({
    queryKey: ["videos", pageIndex.toString()],
    queryFn: async () => {
      if (!actor)
        return { totalCount: 0n, videos: [], nextPageIndex: undefined };
      return actor.getVideos(pageIndex);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useVideosByCategory(category: string, pageIndex: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<PaginatedVideos>({
    queryKey: ["videos-by-category", category, pageIndex.toString()],
    queryFn: async () => {
      if (!actor)
        return { totalCount: 0n, videos: [], nextPageIndex: undefined };
      return actor.getVideosByCategory(category, pageIndex);
    },
    enabled: !!actor && !isFetching && category !== "",
  });
}

export function useVideoById(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<VideoSummary | null>({
    queryKey: ["video", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getVideoById(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useVideosByUser(principal: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<VideoSummary[]>({
    queryKey: ["videos-by-user", principal],
    queryFn: async () => {
      if (!actor || !principal) return [];
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.getVideosByUser(Principal.fromText(principal));
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useCategoryTags() {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["category-tags"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCategoryTags();
    },
    enabled: !!actor && !isFetching,
  });
}

/* ─── User Profile ─── */

export function useCallerUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["caller-profile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["caller-profile"] });
    },
  });
}

/* ─── Saved Videos ─── */

export function useUserSavedVideoIds() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint[]>({
    queryKey: ["saved-video-ids"],
    queryFn: async () => {
      if (!actor) return [];
      const ids = await actor.getUserSavedVideoIds();
      return Array.from(ids);
    },
    enabled: !!actor && !isFetching,
  });
}

/* ─── Mutations ─── */

export function useToggleLike() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (videoId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.toggleLike(videoId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["videos"] });
      void qc.invalidateQueries({ queryKey: ["videos-by-category"] });
      void qc.invalidateQueries({ queryKey: ["videos-by-user"] });
    },
  });
}

export function useToggleSave() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (videoId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.toggleSaveVideo(videoId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["saved-video-ids"] });
    },
  });
}

export function useCreateVideo() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (video: VideoCreate) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createVideo(video);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["videos"] });
      void qc.invalidateQueries({ queryKey: ["videos-by-user"] });
    },
  });
}

export function useDeleteVideo() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (videoId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteVideo(videoId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["videos"] });
      void qc.invalidateQueries({ queryKey: ["videos-by-user"] });
    },
  });
}
