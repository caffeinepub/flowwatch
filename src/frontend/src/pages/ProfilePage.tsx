import { useAuth } from "@/auth";
import { VideoCard } from "@/components/VideoCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_VIDEOS } from "@/data/mockVideos";
import {
  useCallerUserProfile,
  useDeleteVideo,
  useSaveProfile,
  useUserSavedVideoIds,
  useVideoById,
  useVideosByUser,
} from "@/hooks/useQueries";
import { Check, Edit3, Loader2, LogOut, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

/* ─── Saved Video Item (fetch by id) ─── */
function SavedVideoItem({ id, index }: { id: bigint; index: number }) {
  const { data: video } = useVideoById(id);
  if (!video) return null;
  return (
    <VideoCard
      video={video}
      index={index}
      isSaved={true}
      isLoggedIn={true}
      data-ocid={`profile.saved.item.${index + 1}`}
    />
  );
}

/* ─── My Videos list ─── */
function MyVideosList({ principal }: { principal: string }) {
  const { data: videos = [], isLoading } = useVideosByUser(principal);
  const deleteVideo = useDeleteVideo();
  const displayVideos = videos.length > 0 ? videos : MOCK_VIDEOS.slice(0, 2);

  if (isLoading) {
    return (
      <div className="space-y-4" data-ocid="profile.my_videos.loading_state">
        {[1, 2].map((i) => (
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
    );
  }

  if (displayVideos.length === 0) {
    return (
      <div
        className="text-center py-12 bg-card rounded-xl shadow-card"
        data-ocid="profile.my_videos.empty_state"
      >
        <p className="text-muted-foreground font-body text-sm">
          You haven't uploaded any videos yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-ocid="profile.my_videos.list">
      {displayVideos.map((video, i) => (
        <div
          key={video.id.toString()}
          className="relative"
          data-ocid={`profile.my_videos.item.${i + 1}`}
        >
          <VideoCard video={video} index={i} isLoggedIn={true} />
          {/* Delete button overlay -- only for real server videos */}
          {videos.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-3 right-3 bg-card/90 hover:bg-destructive hover:text-destructive-foreground h-7 w-7 p-0 rounded-full"
                  data-ocid={`profile.my_videos.delete_button.${i + 1}`}
                >
                  <Trash2 size={13} />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="profile.delete.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display">
                    Delete video?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="font-body">
                    "{video.title}" will be permanently removed from
                    MindfulReel.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    className="font-body"
                    data-ocid="profile.delete.cancel_button"
                  >
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="font-body bg-destructive text-destructive-foreground"
                    onClick={() => deleteVideo.mutate(video.id)}
                    data-ocid="profile.delete.confirm_button"
                  >
                    {deleteVideo.isPending ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      "Delete"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Saved list ─── */
function SavedVideosList() {
  const { data: savedIds = [], isLoading } = useUserSavedVideoIds();

  if (isLoading) {
    return (
      <div className="space-y-4" data-ocid="profile.saved.loading_state">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="rounded-xl overflow-hidden bg-card shadow-card"
          >
            <Skeleton className="aspect-video w-full" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (savedIds.length === 0) {
    return (
      <div
        className="text-center py-12 bg-card rounded-xl shadow-card"
        data-ocid="profile.saved.empty_state"
      >
        <p className="text-muted-foreground font-body text-sm">
          No saved videos yet. Bookmark videos to find them here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-ocid="profile.saved.list">
      {savedIds.map((id, i) => (
        <SavedVideoItem key={id.toString()} id={id} index={i} />
      ))}
    </div>
  );
}

/* ─── Profile Page ─── */
export function ProfilePage() {
  const { isLoggedIn, login, logout, user } = useAuth();
  const { data: profile, isLoading } = useCallerUserProfile();
  const saveProfile = useSaveProfile();

  const [editing, setEditing] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");

  const principalStr = useMemo(
    () => user?.getPrincipal().toString() ?? null,
    [user],
  );

  const handleEdit = () => {
    setEditUsername(profile?.username ?? "");
    setEditBio(profile?.bio ?? "");
    setEditing(true);
  };

  const handleSave = async () => {
    await saveProfile.mutateAsync({
      username: editUsername.trim() || "mindful_user",
      bio: editBio.trim(),
    });
    setEditing(false);
  };

  const handleCancel = () => setEditing(false);

  if (!isLoggedIn) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-center"
        data-ocid="profile.login.panel"
      >
        <Avatar className="w-16 h-16 mb-5">
          <AvatarFallback className="bg-primary/10 text-primary font-display text-xl">
            ?
          </AvatarFallback>
        </Avatar>
        <h2 className="font-display text-xl font-semibold text-foreground mb-2">
          Your profile
        </h2>
        <p className="text-sm font-body text-muted-foreground max-w-xs mb-6">
          Sign in to manage your profile, videos, and saved content.
        </p>
        <Button
          onClick={login}
          className="font-body px-8"
          data-ocid="profile.login.primary_button"
        >
          Sign in
        </Button>
      </div>
    );
  }

  const displayName = profile?.username || "mindful_user";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-ocid="profile.page"
    >
      {/* Profile header */}
      <div className="bg-card rounded-xl shadow-card p-5 mb-5">
        <div className="flex items-start gap-4">
          <Avatar className="w-14 h-14 shrink-0">
            <AvatarFallback
              className="font-display text-lg font-semibold"
              style={{
                background: "oklch(0.48 0.09 165 / 0.15)",
                color: "oklch(0.35 0.09 165)",
              }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
            ) : editing ? (
              <div className="space-y-2">
                <Input
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="Username"
                  className="h-8 text-sm font-body"
                  data-ocid="profile.username.input"
                />
                <Textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="A short bio about yourself"
                  rows={2}
                  className="text-xs font-body resize-none"
                  data-ocid="profile.bio.textarea"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={saveProfile.isPending}
                    className="h-7 px-3 text-xs font-body gap-1"
                    data-ocid="profile.save_button"
                  >
                    {saveProfile.isPending ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Check size={12} />
                    )}
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleCancel}
                    className="h-7 px-3 text-xs font-body gap-1"
                    data-ocid="profile.cancel_button"
                  >
                    <X size={12} />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-semibold text-foreground text-base">
                    {displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Edit profile"
                    data-ocid="profile.edit_button"
                  >
                    <Edit3 size={14} />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground font-body mt-0.5">
                  {profile?.bio || "No bio yet"}
                </p>
                {principalStr && (
                  <p className="text-xs text-muted-foreground/60 font-body mt-1 truncate">
                    {principalStr.slice(0, 20)}…
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      {principalStr && (
        <Tabs defaultValue="my-videos" data-ocid="profile.tabs.panel">
          <TabsList className="w-full mb-4 font-body">
            <TabsTrigger
              value="my-videos"
              className="flex-1"
              data-ocid="profile.my_videos.tab"
            >
              My Videos
            </TabsTrigger>
            <TabsTrigger
              value="saved"
              className="flex-1"
              data-ocid="profile.saved.tab"
            >
              Saved
            </TabsTrigger>
          </TabsList>

          <TabsContent value="my-videos">
            <MyVideosList principal={principalStr} />
          </TabsContent>

          <TabsContent value="saved">
            <SavedVideosList />
          </TabsContent>
        </Tabs>
      )}

      {/* Sign out */}
      <div className="mt-6 flex justify-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={logout}
          className="text-muted-foreground hover:text-foreground font-body gap-1.5 text-xs"
          data-ocid="profile.logout.button"
        >
          <LogOut size={13} />
          Sign out
        </Button>
      </div>
    </motion.div>
  );
}
