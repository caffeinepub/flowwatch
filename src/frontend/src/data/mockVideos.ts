import type { VideoSummary } from "@/backend.d";
import { Principal } from "@icp-sdk/core/principal";

const ANON = Principal.anonymous();

export const MOCK_VIDEOS: VideoSummary[] = [
  {
    id: 1n,
    title: "How to Make Perfect Sourdough at Home",
    description:
      "Step-by-step guide to creating a tangy, chewy sourdough loaf using a homemade starter. No kneading machine required.",
    videoUrl: "https://www.youtube.com/embed/2FVfJTGpXnU",
    categoryTag: "Cooking",
    creator: ANON,
    likeCount: 1243n,
    createdAt: 1709000000000n,
  },
  {
    id: 2n,
    title: "Morning Forest Walk — 10-Minute Mindfulness",
    description:
      "A calming walk through an old-growth forest. Let the sounds of leaves and birdsong reset your nervous system.",
    videoUrl: "https://www.youtube.com/embed/inpok4MKVLM",
    categoryTag: "Nature",
    creator: ANON,
    likeCount: 3871n,
    createdAt: 1709100000000n,
  },
  {
    id: 3n,
    title: "Origami Cranes — The Ancient Art of Paper Folding",
    description:
      "Learn to fold the traditional Japanese paper crane step by step. A meditative practice with centuries of history.",
    videoUrl: "https://www.youtube.com/embed/mIXQIMECqH4",
    categoryTag: "Art",
    creator: ANON,
    likeCount: 985n,
    createdAt: 1709200000000n,
  },
  {
    id: 4n,
    title: "Acoustic Guitar Fingerpicking Patterns for Beginners",
    description:
      "Five essential fingerpicking patterns that will transform your acoustic guitar playing. Slow demonstrations with tab.",
    videoUrl: "https://www.youtube.com/embed/eeaJ8k4tHlg",
    categoryTag: "Music",
    creator: ANON,
    likeCount: 2105n,
    createdAt: 1709300000000n,
  },
  {
    id: 5n,
    title: "The Science of Sleep — What Actually Happens at Night",
    description:
      "A fascinating look at sleep stages, memory consolidation, and why 8 hours of rest changes everything about your day.",
    videoUrl: "https://www.youtube.com/embed/LWULB9Aoopc",
    categoryTag: "Education",
    creator: ANON,
    likeCount: 5420n,
    createdAt: 1709400000000n,
  },
  {
    id: 6n,
    title: "Sunrise Yoga Flow — 15 Minutes to Start Your Day",
    description:
      "A gentle, energizing yoga sequence to wake up the body and set a calm intention for the day ahead.",
    videoUrl: "https://www.youtube.com/embed/oBu-pQG6sTY",
    categoryTag: "Fitness",
    creator: ANON,
    likeCount: 4312n,
    createdAt: 1709500000000n,
  },
];

export const MOCK_CATEGORIES = [
  "Education",
  "Comedy",
  "Art",
  "Nature",
  "Music",
  "Cooking",
  "Fitness",
  "Travel",
];
