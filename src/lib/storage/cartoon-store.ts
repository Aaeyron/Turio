import type { CartoonVideoPlan } from "@/lib/core/types";

const STORAGE_KEY = "turio-cartoon-videos-v3";

export const DEFAULT_CARTOON_VIDEOS: CartoonVideoPlan[] = [
  {
    id: "vid_photo_overall",
    videoKind: "overall_demo",
    audience: "High School",
    aspectRatio: "16:9",
    title: "Photosynthesis — Full 7-Cut Lesson Demo",
    topic: "Photosynthesis (Grade 7 Science)",
    themeId: "matcha",
    voicePitch: 1.32,
    voiceRate: 0.98,
    voiceLabel: "Young Kid Turio Voice",
    totalSeconds: 74,
    createdAt: "2026-12-29T00:00:00.000Z",
    scenes: [
      {
        id: "ph_1",
        order: 1,
        title: "Welcome & Curious Hook",
        durationSeconds: 10,
        mood: "wave",
        backdrop: "sunny_meadow",
        transition: "zoom_in",
        narration:
          "Hi classmates! I'm Turio! Have you ever wondered if a mango tree walks to the school canteen when it gets hungry?",
        captionText: "Does a mango tree visit the canteen for lunch?",
        boardText: "Photosynthesis",
        propIcon: "leaf",
        exampleItems: [
          { icon: "leaf", label: "Mango Tree", detail: "Stays rooted in the school yard" },
          { icon: "question", label: "Big Question", detail: "How does it make its own lunch?" },
        ],
      },
      {
        id: "ph_2",
        order: 2,
        title: "3 Natural Ingredients",
        durationSeconds: 12,
        mood: "point",
        backdrop: "warm_chalkboard",
        transition: "slide_left",
        narration:
          "Plants are tiny green chefs! They gather three ingredients: warm sunlight, water from their roots, and carbon dioxide from the air!",
        captionText: "Ingredients IN: Sunlight + Water + Carbon Dioxide",
        boardText: "6CO₂ + 6H₂O + Sunlight",
        propIcon: "sun",
        exampleItems: [
          { icon: "sun", label: "Sunlight", detail: "Energy captured by leaves" },
          { icon: "droplet", label: "Water (H₂O)", detail: "Pulled up through the roots" },
          { icon: "wind", label: "Carbon Dioxide", detail: "Breathed in from the air" },
        ],
      },
      {
        id: "ph_3",
        order: 3,
        title: "Inside the Green Leaf Kitchen",
        durationSeconds: 11,
        mood: "explain",
        backdrop: "forest_classroom",
        transition: "zoom_out",
        narration:
          "Inside every green leaf is chlorophyll! Think of chlorophyll like a solar-powered kitchen that mixes all three ingredients together!",
        captionText: "Chlorophyll acts like a solar-powered leaf kitchen",
        boardText: "Leaf Kitchen = Chlorophyll",
        propIcon: "sparkles",
        exampleItems: [
          { icon: "leaf", label: "Chloroplast", detail: "Tiny green room inside leaf cells" },
          { icon: "sparkles", label: "Chlorophyll", detail: "Green pigment trapping sunlight" },
        ],
      },
      {
        id: "ph_4",
        order: 4,
        title: "2 Amazing Products Made",
        durationSeconds: 11,
        mood: "explain",
        backdrop: "notebook_desk",
        transition: "slide_up",
        narration:
          "Ta-da! Out comes two super gifts: sweet glucose sugar to help the plant grow tall, and fresh oxygen gas for us to breathe!",
        captionText: "Products OUT: Glucose Food + Fresh Oxygen!",
        boardText: "→ C₆H₁₂O₆ + 6O₂",
        propIcon: "star",
        exampleItems: [
          { icon: "star", label: "Glucose (Food)", detail: "Sweet energy for stems, fruits & leaves" },
          { icon: "wind", label: "Oxygen (O₂)", detail: "Fresh air released for people & animals" },
        ],
      },
      {
        id: "ph_5",
        order: 5,
        title: "Real Philippine Examples",
        durationSeconds: 10,
        mood: "point",
        backdrop: "sunny_meadow",
        transition: "fade",
        narration:
          "Look around our barangay! Rice palay in the fields, banana trees, and backyard kalamansi all use photosynthesis every sunny morning!",
        captionText: "Palay, banana trees & kalamansi do this daily!",
        boardText: "Plants in Our Barangay",
        propIcon: "leaf",
        exampleItems: [
          { icon: "leaf", label: "Rice Palay", detail: "Stores glucose inside rice grains" },
          { icon: "sun", label: "Banana & Mango", detail: "Turns sunlight into sweet fruits" },
        ],
      },
      {
        id: "ph_6",
        order: 6,
        title: "Quick Class Check!",
        durationSeconds: 10,
        mood: "curious",
        backdrop: "warm_chalkboard",
        transition: "zoom_in",
        narration:
          "Pop quiz time! Which gas do plants release during photosynthesis that helps everyone in our classroom breathe?",
        captionText: "Pop Quiz: Which gas helps us breathe?",
        boardText: "Answer: Oxygen (O₂)!",
        propIcon: "question",
        exampleItems: [
          { icon: "question", label: "Question", detail: "Gas released by green leaves?" },
          { icon: "check", label: "Correct Answer", detail: "Oxygen (O₂) — fresh air for all!" },
        ],
      },
      {
        id: "ph_7",
        order: 7,
        title: "Chant & Celebration!",
        durationSeconds: 10,
        mood: "celebrate",
        backdrop: "sunny_meadow",
        transition: "slide_up",
        narration:
          "Say it with me: Sun, water, air go in — sugar and oxygen win! Yay! Great job learning photosynthesis with Turio today!",
        captionText: "Sun, water, air go in — sugar & oxygen win!",
        boardText: "Awesome Job, Class!",
        propIcon: "heart",
        exampleItems: [
          { icon: "sun", label: "IN", detail: "Sunlight + Water + Carbon Dioxide" },
          { icon: "heart", label: "OUT", detail: "Glucose Food + Fresh Oxygen!" },
        ],
      },
    ],
  },
  {
    id: "vid_frac_overall",
    videoKind: "overall_demo",
    audience: "Elementary",
    aspectRatio: "16:9",
    title: "Adding Similar Fractions — Full 6-Cut Bibingka Demo",
    topic: "Adding Similar Fractions (Grade 4 Math)",
    themeId: "sunny",
    voicePitch: 1.32,
    voiceRate: 0.98,
    voiceLabel: "Young Kid Turio Voice",
    totalSeconds: 62,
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
          "Hi kids! I'm Turio! Imagine slicing one warm, yummy bibingka into 4 equal pieces to share during recess!",
        captionText: "1 warm bibingka sliced into 4 equal parts",
        boardText: "1 Whole = 4/4",
        propIcon: "pie",
        exampleItems: [
          { icon: "pie", label: "1 Whole Bibingka", detail: "Cut into 4 equal yummy slices" },
          { icon: "heart", label: "Sharing Time", detail: "Each slice is 1/4 of the whole" },
        ],
      },
      {
        id: "fr_2",
        order: 2,
        title: "What Are Similar Fractions?",
        durationSeconds: 10,
        mood: "point",
        backdrop: "sunny_meadow",
        transition: "slide_left",
        narration:
          "Similar fractions are best friends that have the exact same bottom number, called the denominator — like 1/4 and 2/4!",
        captionText: "Same bottom number = Similar Fractions!",
        boardText: "1/4  and  2/4",
        propIcon: "book",
        exampleItems: [
          { icon: "book", label: "Numerator (Top)", detail: "Counts how many slices we have" },
          { icon: "check", label: "Denominator (Bottom)", detail: "Both are 4 — they match!" },
        ],
      },
      {
        id: "fr_3",
        order: 3,
        title: "Example 1: Sharing Bibingka",
        durationSeconds: 11,
        mood: "explain",
        backdrop: "warm_chalkboard",
        transition: "zoom_out",
        narration:
          "You eat 1 slice, and your seatmate eats 2 slices. Add only the top numbers: 1 plus 2 equals 3! Keep the bottom 4!",
        captionText: "1/4 + 2/4 = 3/4 (Add tops, keep bottom 4!)",
        boardText: "1/4 + 2/4 = 3/4",
        propIcon: "pencil",
        exampleItems: [
          { icon: "pie", label: "Your Slice: 1/4", detail: "1 piece of bibingka" },
          { icon: "pie", label: "Friend's Slices: 2/4", detail: "2 pieces of bibingka" },
          { icon: "star", label: "Total: 3/4", detail: "1 + 2 = 3, copy bottom 4!" },
        ],
      },
      {
        id: "fr_4",
        order: 4,
        title: "Example 2: Classroom Pizza!",
        durationSeconds: 11,
        mood: "explain",
        backdrop: "forest_classroom",
        transition: "slide_up",
        narration:
          "Let's try another! A pizza has 6 equal slices. Team A eats 2/6 and Team B eats 3/6. Add 2 plus 3 to get 5/6!",
        captionText: "Pizza Example: 2/6 + 3/6 = 5/6",
        boardText: "2/6 + 3/6 = 5/6",
        propIcon: "pie",
        exampleItems: [
          { icon: "pie", label: "Team A: 2/6", detail: "2 slices out of 6" },
          { icon: "pie", label: "Team B: 3/6", detail: "3 slices out of 6" },
          { icon: "check", label: "Answer: 5/6", detail: "Only 1/6 left in the box!" },
        ],
      },
      {
        id: "fr_5",
        order: 5,
        title: "Quick Try Together!",
        durationSeconds: 10,
        mood: "curious",
        backdrop: "notebook_desk",
        transition: "fade",
        narration:
          "Your turn! What is 3/8 plus 4/8 of a chocolate bar? Count 3 plus 4 on your fingers... yes, 7/8!",
        captionText: "Your Turn: 3/8 + 4/8 = 7/8!",
        boardText: "3/8 + 4/8 = 7/8",
        propIcon: "question",
        exampleItems: [
          { icon: "question", label: "Challenge", detail: "3/8 + 4/8 = ?" },
          { icon: "sparkles", label: "You Got It!", detail: "3 + 4 = 7, copy 8 → 7/8!" },
        ],
      },
      {
        id: "fr_6",
        order: 6,
        title: "Super Math Stars!",
        durationSeconds: 10,
        mood: "celebrate",
        backdrop: "sunny_meadow",
        transition: "zoom_in",
        narration:
          "Remember Turio's golden rule: Same bottom? Just add the top and copy the bottom! You're all math superstars today!",
        captionText: "Same bottom? Add the top, copy the bottom!",
        boardText: "Awesome Job, Grade 4!",
        propIcon: "star",
        exampleItems: [
          { icon: "check", label: "Step 1", detail: "Check if denominators match" },
          { icon: "star", label: "Step 2", detail: "Add numerators & copy denominator!" },
        ],
      },
    ],
  },
  {
    id: "vid_figures_overall",
    videoKind: "overall_demo",
    audience: "High School",
    aspectRatio: "16:9",
    title: "Figures of Speech — Full 6-Cut Literary Demo",
    topic: "Figures of Speech (Grade 10 English)",
    themeId: "lavender",
    voicePitch: 1.32,
    voiceRate: 0.98,
    voiceLabel: "Young Kid Turio Voice",
    totalSeconds: 60,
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
          "Hi everyone! I'm Turio! Today let's see how writers and poets paint bright, colorful pictures in our minds using figures of speech!",
        captionText: "How writers paint vivid pictures with words",
        boardText: "Figures of Speech",
        propIcon: "book",
        exampleItems: [
          { icon: "book", label: "Simile", detail: "Compares using 'like' or 'as'" },
          { icon: "sparkles", label: "Metaphor", detail: "Direct comparison without 'like/as'" },
          { icon: "leaf", label: "Personification", detail: "Gives human actions to things" },
        ],
      },
      {
        id: "fg_2",
        order: 2,
        title: "Example 1: Simile",
        durationSeconds: 10,
        mood: "point",
        backdrop: "notebook_desk",
        transition: "zoom_in",
        narration:
          "A simile compares two unlike things using 'like' or 'as' — for example, 'Her smile was as bright as the morning sun!'",
        captionText: "Simile uses 'like' or 'as'",
        boardText: "As bright as the sun",
        propIcon: "sun",
        exampleItems: [
          { icon: "sun", label: "Example 1", detail: "\"As bright as the morning sun\"" },
          { icon: "star", label: "Example 2", detail: "\"He runs like the wind\"" },
        ],
      },
      {
        id: "fg_3",
        order: 3,
        title: "Example 2: Metaphor",
        durationSeconds: 10,
        mood: "explain",
        backdrop: "warm_chalkboard",
        transition: "slide_left",
        narration:
          "A metaphor makes a direct comparison with no 'like' or 'as' — saying 'Time is a river' or 'Our classroom is a beehive of ideas!'",
        captionText: "Metaphor says one thing IS another",
        boardText: "Time is a river",
        propIcon: "bulb",
        exampleItems: [
          { icon: "droplet", label: "Example 1", detail: "\"Time is a fast-flowing river\"" },
          { icon: "bulb", label: "Example 2", detail: "\"The classroom is a beehive of ideas\"" },
        ],
      },
      {
        id: "fg_4",
        order: 4,
        title: "Example 3: Personification",
        durationSeconds: 10,
        mood: "explain",
        backdrop: "sunny_meadow",
        transition: "zoom_out",
        narration:
          "Personification gives human actions to nature or objects — like 'The bamboo trees danced happily in the afternoon breeze!'",
        captionText: "Giving human traits to nature or objects",
        boardText: "The bamboo danced",
        propIcon: "leaf",
        exampleItems: [
          { icon: "leaf", label: "Example 1", detail: "\"The bamboo trees danced in the breeze\"" },
          { icon: "wind", label: "Example 2", detail: "\"The evening wind whispered softly\"" },
        ],
      },
      {
        id: "fg_5",
        order: 5,
        title: "Quick Spot-It Check!",
        durationSeconds: 10,
        mood: "curious",
        backdrop: "notebook_desk",
        transition: "slide_up",
        narration:
          "Quick check! 'The alarm clock screamed at 6 AM!' Is that a simile, metaphor, or personification? Yes — personification!",
        captionText: "\"The alarm clock screamed!\" → Personification",
        boardText: "Answer: Personification!",
        propIcon: "question",
        exampleItems: [
          { icon: "question", label: "Line", detail: "\"The alarm clock screamed at 6 AM\"" },
          { icon: "check", label: "Why?", detail: "Clocks can't scream — human action!" },
        ],
      },
      {
        id: "fg_6",
        order: 6,
        title: "Your Turn to Create!",
        durationSeconds: 10,
        mood: "celebrate",
        backdrop: "forest_classroom",
        transition: "fade",
        narration:
          "Awesome! Now you can spot and write similes, metaphors, and personification in poems and stories. Let's write our own lines!",
        captionText: "Simile · Metaphor · Personification",
        boardText: "Great Job, Writers!",
        propIcon: "star",
        exampleItems: [
          { icon: "pencil", label: "Class Task", detail: "Write 1 simile, 1 metaphor & 1 personification" },
          { icon: "heart", label: "Have Fun!", detail: "Share your favorite line with a seatmate" },
        ],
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
