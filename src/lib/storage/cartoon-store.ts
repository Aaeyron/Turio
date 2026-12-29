import type { CartoonVideoPlan } from "@/lib/core/types";

const STORAGE_KEY = "turio-cartoon-videos-v2";

export const DEFAULT_CARTOON_VIDEOS: CartoonVideoPlan[] = [
  {
    id: "vid_photo_overall",
    videoKind: "overall_demo",
    audience: "High School",
    aspectRatio: "16:9",
    title: "Photosynthesis — Full Demo Topic Presentation",
    topic: "Photosynthesis (Grade 7 Science)",
    themeId: "matcha",
    voicePitch: 1.02,
    voiceRate: 1.0,
    voiceLabel: "Clear & Engaging (High School)",
    totalSeconds: 52,
    createdAt: "2026-12-29T00:00:00.000Z",
    scenes: [
      {
        id: "ph_1",
        order: 1,
        title: "Welcome & Hook",
        durationSeconds: 10,
        mood: "wave",
        backdrop: "sunny_meadow",
        transition: "zoom_in",
        narration:
          "Good day class! I'm Turio. Ever wondered if a mango tree visits the school canteen for lunch?",
        captionText: "Does a mango tree visit the canteen for lunch?",
        boardText: "Photosynthesis",
        propIcon: "leaf",
      },
      {
        id: "ph_2",
        order: 2,
        title: "Three Key Ingredients",
        durationSeconds: 12,
        mood: "point",
        backdrop: "warm_chalkboard",
        transition: "slide_left",
        narration:
          "No! Plants cook right inside their leaves using sunlight, water from the roots, and carbon dioxide from the air.",
        captionText: "Sunlight + Water + Carbon Dioxide",
        boardText: "6CO₂ + 6H₂O + Light",
        propIcon: "bulb",
      },
      {
        id: "ph_3",
        order: 3,
        title: "Inside the Green Leaf",
        durationSeconds: 11,
        mood: "explain",
        backdrop: "forest_classroom",
        transition: "zoom_out",
        narration:
          "Inside green chlorophyll, the plant transforms those ingredients into glucose food and fresh oxygen for everyone!",
        captionText: "Output: Glucose Food + Fresh Oxygen!",
        boardText: "→ C₆H₁₂O₆ + 6O₂",
        propIcon: "star",
      },
      {
        id: "ph_4",
        order: 4,
        title: "Quick Class Check",
        durationSeconds: 10,
        mood: "think",
        backdrop: "notebook_desk",
        transition: "slide_up",
        narration:
          "Quick question, class! Which gas do plants release that helps us breathe every single day?",
        captionText: "Quick check: Which gas helps us breathe?",
        boardText: "Answer: Oxygen (O₂)",
        propIcon: "question",
      },
      {
        id: "ph_5",
        order: 5,
        title: "Memory Chant Wrap-Up",
        durationSeconds: 9,
        mood: "celebrate",
        backdrop: "sunny_meadow",
        transition: "fade",
        narration:
          "Sun, water, air go in — sugar and oxygen win! Awesome job learning photosynthesis with Turio!",
        captionText: "Sun, water, air go in — sugar & oxygen win!",
        boardText: "Great job, Grade 7!",
        propIcon: "heart",
      },
    ],
  },
  {
    id: "vid_frac_overall",
    videoKind: "overall_demo",
    audience: "Elementary",
    aspectRatio: "16:9",
    title: "Adding Similar Fractions — Bibingka Classroom Demo",
    topic: "Adding Similar Fractions (Grade 4 Math)",
    themeId: "sunny",
    voicePitch: 1.16,
    voiceRate: 0.96,
    voiceLabel: "Playful & Warm (Elementary)",
    totalSeconds: 48,
    createdAt: "2026-12-29T00:00:00.000Z",
    scenes: [
      {
        id: "fr_1",
        order: 1,
        title: "Warm Bibingka Story!",
        durationSeconds: 10,
        mood: "wave",
        backdrop: "notebook_desk",
        transition: "zoom_in",
        narration:
          "Hi kids! Imagine slicing one warm, yummy bibingka into 4 equal pieces to share with your friends!",
        captionText: "1 warm bibingka sliced into 4 equal parts",
        boardText: "1 Whole = 4/4",
        propIcon: "heart",
      },
      {
        id: "fr_2",
        order: 2,
        title: "What Are Similar Fractions?",
        durationSeconds: 10,
        mood: "point",
        backdrop: "sunny_meadow",
        transition: "slide_up",
        narration:
          "Similar fractions have the exact same bottom number, called the denominator — like 1/4 and 2/4!",
        captionText: "Same bottom number = Similar Fractions!",
        boardText: "1/4  and  2/4",
        propIcon: "book",
      },
      {
        id: "fr_3",
        order: 3,
        title: "Add the Top Numbers Only",
        durationSeconds: 10,
        mood: "explain",
        backdrop: "warm_chalkboard",
        transition: "slide_left",
        narration:
          "You eat 1 slice, and your seatmate eats 2 slices. Just add the top numbers: 1 plus 2 equals 3!",
        captionText: "1/4 + 2/4 = 3/4 (Keep the bottom 4!)",
        boardText: "1/4 + 2/4 = 3/4",
        propIcon: "pencil",
      },
      {
        id: "fr_4",
        order: 4,
        title: "Try It Together!",
        durationSeconds: 9,
        mood: "curious",
        backdrop: "forest_classroom",
        transition: "zoom_out",
        narration:
          "Your turn, class! If we have 2/6 plus 3/6 of a pizza, how many sixths do we have in all?",
        captionText: "Try it: 2/6 + 3/6 = ?",
        boardText: "Answer: 5/6!",
        propIcon: "question",
      },
      {
        id: "fr_5",
        order: 5,
        title: "Super Math Stars!",
        durationSeconds: 9,
        mood: "celebrate",
        backdrop: "sunny_meadow",
        transition: "fade",
        narration:
          "Same denominator? Just add the numerators and copy the bottom! You're all math superstars today!",
        captionText: "Same bottom? Add the top, copy the bottom!",
        boardText: "Awesome job, Grade 4!",
        propIcon: "star",
      },
    ],
  },
  {
    id: "vid_figures_overall",
    videoKind: "overall_demo",
    audience: "High School",
    aspectRatio: "16:9",
    title: "Figures of Speech — Simile, Metaphor & Personification",
    topic: "Figures of Speech (Grade 10 English)",
    themeId: "lavender",
    voicePitch: 0.96,
    voiceRate: 0.94,
    voiceLabel: "Calm Storytelling",
    totalSeconds: 50,
    createdAt: "2026-12-29T00:00:00.000Z",
    scenes: [
      {
        id: "fg_1",
        order: 1,
        title: "Painting With Words",
        durationSeconds: 10,
        mood: "wave",
        backdrop: "forest_classroom",
        transition: "fade",
        narration:
          "Welcome back! Today we explore how writers paint vivid pictures in our minds using figures of speech.",
        captionText: "How writers paint vivid pictures with words",
        boardText: "Figures of Speech",
        propIcon: "book",
      },
      {
        id: "fg_2",
        order: 2,
        title: "Simile: Using Like or As",
        durationSeconds: 10,
        mood: "point",
        backdrop: "notebook_desk",
        transition: "zoom_in",
        narration:
          "A simile compares two unlike things using the words 'like' or 'as' — for example, 'Her smile was as bright as the morning sun.'",
        captionText: "Simile compares using 'like' or 'as'",
        boardText: "As bright as the sun",
        propIcon: "bulb",
      },
      {
        id: "fg_3",
        order: 3,
        title: "Metaphor: Direct Comparison",
        durationSeconds: 10,
        mood: "explain",
        backdrop: "warm_chalkboard",
        transition: "slide_left",
        narration:
          "A metaphor makes a direct comparison without 'like' or 'as' — saying 'Time is a river flowing swiftly past us.'",
        captionText: "Metaphor says one thing IS another",
        boardText: "Time is a river",
        propIcon: "pencil",
      },
      {
        id: "fg_4",
        order: 4,
        title: "Personification: Human Traits",
        durationSeconds: 10,
        mood: "curious",
        backdrop: "sunny_meadow",
        transition: "zoom_out",
        narration:
          "Personification gives human actions to non-human things — like 'The bamboo trees danced happily in the afternoon breeze.'",
        captionText: "Giving human traits to nature or objects",
        boardText: "The bamboo danced",
        propIcon: "leaf",
      },
      {
        id: "fg_5",
        order: 5,
        title: "Ready to Write!",
        durationSeconds: 10,
        mood: "celebrate",
        backdrop: "forest_classroom",
        transition: "slide_up",
        narration:
          "Now you can spot similes, metaphors, and personification in any poem or song. Let's write our own lines in class!",
        captionText: "Simile · Metaphor · Personification",
        boardText: "Your turn to create!",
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
