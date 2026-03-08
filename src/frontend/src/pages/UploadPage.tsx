import { useAuth } from "@/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MOCK_CATEGORIES } from "@/data/mockVideos";
import { useCreateVideo } from "@/hooks/useQueries";
import { CheckCircle, Loader2, Upload } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export function UploadPage() {
  const { isLoggedIn, login } = useAuth();
  const createVideo = useCreateVideo();

  const [form, setForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    categoryTag: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.videoUrl.trim()) errs.videoUrl = "Video URL is required";
    if (!form.categoryTag) errs.categoryTag = "Please select a category";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    await createVideo.mutateAsync(form);
    setSuccess(true);
    setForm({ title: "", description: "", videoUrl: "", categoryTag: "" });
    setTimeout(() => setSuccess(false), 4000);
  };

  if (!isLoggedIn) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-center"
        data-ocid="upload.login.panel"
      >
        <div
          className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center text-3xl"
          style={{ background: "oklch(0.48 0.09 165 / 0.12)" }}
        >
          🎬
        </div>
        <h2 className="font-display text-xl font-semibold text-foreground mb-2">
          Share your perspective
        </h2>
        <p className="text-sm font-body text-muted-foreground max-w-xs mb-6">
          Sign in to upload videos and contribute to the MindfulReel community.
        </p>
        <Button
          onClick={login}
          className="font-body px-8"
          data-ocid="upload.login.primary_button"
        >
          Sign in to upload
        </Button>
      </div>
    );
  }

  if (success) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center py-20 text-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        data-ocid="upload.success_state"
      >
        <CheckCircle
          size={48}
          className="mb-4"
          style={{ color: "oklch(0.48 0.09 165)" }}
        />
        <h2 className="font-display text-xl font-semibold text-foreground mb-2">
          Video shared!
        </h2>
        <p className="text-sm font-body text-muted-foreground">
          Your video has been added to the feed.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="font-display text-xl font-semibold text-foreground mb-1">
        Share a video
      </h2>
      <p className="text-sm font-body text-muted-foreground mb-6">
        Share something that inspires, educates, or brings joy.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
        data-ocid="upload.form.panel"
      >
        {/* Title */}
        <div className="space-y-1.5">
          <Label
            htmlFor="upload-title"
            className="font-body text-sm font-medium"
          >
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="upload-title"
            placeholder="Give your video a clear, descriptive title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="font-body"
            data-ocid="upload.title.input"
          />
          {errors.title && (
            <p
              className="text-xs text-destructive font-body"
              data-ocid="upload.title.error_state"
            >
              {errors.title}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label
            htmlFor="upload-desc"
            className="font-body text-sm font-medium"
          >
            Description
          </Label>
          <Textarea
            id="upload-desc"
            placeholder="What's this video about? What will viewers learn or feel?"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            rows={3}
            className="font-body resize-none"
            data-ocid="upload.description.textarea"
          />
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <Label
            htmlFor="upload-category"
            className="font-body text-sm font-medium"
          >
            Category <span className="text-destructive">*</span>
          </Label>
          <Select
            value={form.categoryTag}
            onValueChange={(v) => setForm((f) => ({ ...f, categoryTag: v }))}
          >
            <SelectTrigger
              id="upload-category"
              className="font-body"
              data-ocid="upload.category.select"
            >
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {MOCK_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat} className="font-body">
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.categoryTag && (
            <p
              className="text-xs text-destructive font-body"
              data-ocid="upload.category.error_state"
            >
              {errors.categoryTag}
            </p>
          )}
        </div>

        {/* Video URL */}
        <div className="space-y-1.5">
          <Label htmlFor="upload-url" className="font-body text-sm font-medium">
            Video URL <span className="text-destructive">*</span>
          </Label>
          <Input
            id="upload-url"
            type="url"
            placeholder="https://www.youtube.com/embed/..."
            value={form.videoUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, videoUrl: e.target.value }))
            }
            className="font-body"
            data-ocid="upload.url.input"
          />
          <p className="text-xs text-muted-foreground font-body">
            YouTube embed URLs work best (e.g. youtube.com/embed/VIDEO_ID)
          </p>
          {errors.videoUrl && (
            <p
              className="text-xs text-destructive font-body"
              data-ocid="upload.url.error_state"
            >
              {errors.videoUrl}
            </p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={createVideo.isPending}
          className="w-full font-body gap-2"
          data-ocid="upload.submit_button"
        >
          {createVideo.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload size={16} />
              Share video
            </>
          )}
        </Button>

        {createVideo.isError && (
          <p
            className="text-sm text-destructive font-body text-center"
            data-ocid="upload.error_state"
          >
            Something went wrong. Please try again.
          </p>
        )}
      </form>
    </motion.div>
  );
}
