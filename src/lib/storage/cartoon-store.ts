import type { CartoonVideoPlan } from "@/lib/core/types";

const STORAGE_KEY = "turio-cartoon-videos-v1";

export const DEFAULT_CARTOON_VIDEOS: CartoonVideoPlan[] = [
  {
    id: "vid_photo_overall",
    videoKind: "overall_demo",
    audience: "High School",
    aspectRatio: "16:9",
    title: "Photosynthesis — Turio Cartoon Demo",
    topic: "Photosynthesis",
    totalSeconds: 52,
    createdAt: "2026-12-27T00:00:00.000Z",
    scenes: [
      {
        id: "ph_1",
        order: 1,
        title: "Welcome!",
        durationSeconds: 10,
        mood: "wave",
        backdrop: "sunny_meadow",
        narration: "Good day! I'm Turio. Ever wondered if a mango tree visits the canteen for lunch?",
        captionText: "Does a mango tree visit the canteen?",
        boardText: "Photosynthesis",
        propIcon: "leaf",
      },
      {
        id: "ph_2",
        order: 2,
        title: "Three Ingredients",
        durationSeconds: 12,
        mood: "point",
        backdrop: "warm_chalkboard",
        narration: "No! It cooks inside its leaves using sunlight, water from roots, and carbon dioxide from the air.",
        captionText: "Sunlight + Water + Carbon Dioxide",
        boardText: "6CO₂ + 6H₂O + Light",
        propIcon: "bulb",
      },
      {
        id: "ph_3",
        order: 3,
        title: "Magic Inside the Leaf",
        durationSeconds: 11,
        mood: "explain",
        backdrop: "forest_classroom",
        narration: "Inside green chlorophyll, the plant turns those ingredients into glucose food and fresh oxygen!",
        captionText: "Output: Glucose + Fresh Oxygen!",
        boardText: "→ C₆H₁₂O₆ + 6O₂",
        propIcon: "star",
      },
      {
        id: "ph_4",
        order: 4,
        title: "Quick Check",
        durationSeconds: 10,
        mood: "think",
        backdrop: "notebook_desk",
        narration: "Which gas do plants release that helps us breathe every single day?",
        captionText: "Quick check: Which gas helps us breathe?",
        boardText: "Answer: Oxygen (O₂)",
        propIcon: "question",
      },
      {
        id: "ph_5",
        order: 5,
        title: "Wrap-up!",
        durationSeconds: 9,
        mood: "celebrate",
        backdrop: "sunny_meadow",
        narration: "Sun, water, air go in — sugar and oxygen win! Awesome job learning with Turio!",
        captionText: "Sun, water, air in — oxygen win!",
        boardText: "Great job today!",
        propIcon: "heart",
      },
    ],
  },
  {
    id: "vid_frac_ex",
    videoKind: "example_clip",
    audience: "Elementary",
    aspectRatio: "9:16",
    title: "Similar Fractions — Bibingka Story",
    topic: "Adding Similar Fractions",
    totalSeconds: 30,
    createdAt: "2026-12-27T00:00:00.000Z",
    scenes: [
      {
        id: "fr_1",
        order: 1,
        title: "Warm Bibingka!",
        durationSeconds: 10,
        mood: "wave",
        backdrop: "notebook_desk",
        narration: "Hi kids! Imagine slicing one warm bibingka into 4 equal yummy pieces!",
        captionText: "1 bibingka sliced into 4 equal parts",
        boardText: "1 whole = 4/4",
        propIcon: "heart",
      },
      {
        id: "fr_2",
        order: 2,
        title: "Share With a Friend",
        durationSeconds: 10,
        mood: "explain",
        backdrop: "warm_chalkboard",
        narration: "You eat 1 slice, and your friend eats 2 slices. Add the top numbers only!",
        captionText: "1/4 + 2/4 = ? (Add tops only!)",
        boardText: "1/4 + 2/4 = 3/4",
        propIcon: "pencil",
      },
      {
        id: "fr_3",
        order: 3,
        title: "Yum, You Got It!",
        durationSeconds: 10,
        mood: "celebrate",
        backdrop: "sunny_meadow",
        narration: "Together you shared three-fourths of the bibingka! Keep denominators the same!",
        captionText: "Same bottom? Just add the top!",
        boardText: "3/4 eaten · 1/4 left",
        propIcon: "star",
      },
    ],
  },
];

export function loadCartoonVideos(): CartoonVideoPlan[] {
  if (typeof window === "undefined") return DEFAULT_CARTOON_VIDEOS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CARTOON_VIDEOS;
    const parsed = JSON.parse(raw) as CartoonVideoPlan[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CARTOON_VIDEOS;
  } catch {
    return DEFAULT_CARTOON_VIDEOS;
  }
}

export function saveCartoonVideo(video: CartoonVideoPlan): CartoonVideoPlan[] {
  const existing = loadCartoonVideos().filter((v) => v.id !== video.id);
  const next = [video, ...existing].slice(0, 20);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function deleteCartoonVideo(id: string): CartoonVideoPlan[] {
  const next = loadCartoonVideos().filter((v) => v.id !== id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}
