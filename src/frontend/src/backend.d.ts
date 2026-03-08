import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export type VideoId = bigint;
export interface VideoSummary {
    id: VideoId;
    title: string;
    creator: Principal;
    likeCount: bigint;
    createdAt: Timestamp;
    description: string;
    videoUrl: string;
    categoryTag: string;
}
export interface VideoCreate {
    title: string;
    description: string;
    videoUrl: string;
    categoryTag: string;
}
export interface UserProfile {
    bio: string;
    username: string;
}
export interface PaginatedVideos {
    totalCount: bigint;
    nextPageIndex?: bigint;
    videos: Array<VideoSummary>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createVideo(video: VideoCreate): Promise<VideoId>;
    deleteVideo(videoId: VideoId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategoryTags(): Promise<Array<string>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserSavedVideoIds(): Promise<BigUint64Array>;
    getVideoById(id: VideoId): Promise<VideoSummary | null>;
    getVideos(pageIndex: bigint): Promise<PaginatedVideos>;
    getVideosByCategory(category: string, pageIndex: bigint): Promise<PaginatedVideos>;
    getVideosByUser(creator: Principal): Promise<Array<VideoSummary>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleLike(videoId: VideoId): Promise<boolean>;
    toggleSaveVideo(videoId: VideoId): Promise<boolean>;
}
