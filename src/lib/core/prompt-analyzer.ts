import type {
  LanguageOption,
  SlideThemeId,
  TemplateId,
  VideoTransition,
} from "./types";

export interface PromptAnalysis {
  topic: string;
  subject: string;
  gradeLevel: string;
  audience: "Elementary" | "High School";
  templateId: TemplateId;
  language: LanguageOption;
  themeId: SlideThemeId;
  themeReason: string;
  voicePitch: number;
  voiceRate: number;
  voiceLabel: string;
  bgmMood: "playful" | "calm" | "upbeat";
  wantsDemoVideo: boolean;
}

const SUBJECT_RULES: { subject: string; pattern: RegExp }[] = [
  {
    subject: "Science",
    pattern:
      /\b(science|photosynthesis|plant|plants|cell|cells|water cycle|ecosystem|planet|solar system|matter|energy|gravity|force|human body|weather|volcano|biology|chemistry|physics|animal|animals)\b/i,
  },
  {
    subject: "Mathematics",
    pattern:
      /\b(math|mathematics|fraction|fractions|algebra|geometry|addition|subtraction|multiplication|division|decimal|decimals|percentage|ratio|equation|polygon|triangle|numbers|counting)\b/i,
  },
  {
    subject: "English",
    pattern:
      /\b(english|grammar|simile|metaphor|personification|figures? of speech|noun|verb|adjective|reading|story|poem|poetry|essay|literature|vocabulary|sentence|comprehension)\b/i,
  },
  {
    subject: "Filipino",
    pattern:
      /\b(filipino|panitikan|pangngalan|pandiwa|pang-uri|tula|maikling kwento|alamat|pabula|sanaysay|balarila|wika)\b/i,
  },
  {
    subject: "Araling Panlipunan",
    pattern:
      /\b(araling panlipunan|ap\b|kasaysayan|history|philippine history|rizal|katipunan|geography|heograpiya|komunidad|barangay|pamahalaan|ekonomiks|bayani)\b/i,
  },
  {
    subject: "Values Education (EsP)",
    pattern:
      /\b(esp\b|edukasyon sa pagpapakatao|values|kindness|respect|honesty|paggalang|kabutihan|pagmamahal|family|pamilya)\b/i,
  },
  {
    subject: "MAPEH",
    pattern:
      /\b(mapeh|music|arts?|physical education|pe\b|health|rhythm|color wheel|nutrition|exercise|dance)\b/i,
  },
  {
    subject: "TLE / ICT",
    pattern:
      /\b(tle\b|ict\b|computer|coding|baking|cooking|agriculture|entrepreneurship|digital|spreadsheet)\b/i,
  },
];

const THEME_RULES: { themeId: SlideThemeId; reason: string; pattern: RegExp }[] = [
  {
    themeId: "sunny",
    reason: "Sunny Classroom (bright & playful)",
    pattern: /\b(sunny|bright|yellow|playful|fun|cheerful|happy|colorful|cartoon|kids?|children|pupils?)\b/i,
  },
  {
    themeId: "matcha",
    reason: "Matcha Notebook (fresh botanical & calm)",
    pattern: /\b(nature|botanical|green|leaf|leaves|forest|matcha|eco|earth|calm|minimal|clean)\b/i,
  },
  {
    themeId: "lavender",
    reason: "Lavender Clouds (storybook pastel)",
    pattern: /\b(pastel|lavender|purple|dreamy|storybook|magical|creative|aesthetic|poetry|literature)\b/i,
  },
  {
    themeId: "peach",
    reason: "Peach Blossom (warm & friendly)",
    pattern: /\b(peach|pink|warm|cute|cozy|blossom|art|values|kindness|family|heart)\b/i,
  },
  {
    themeId: "chalkboard",
    reason: "Cozy Chalkboard (classic classroom)",
    pattern: /\b(chalkboard|dark|classic|board|vintage|formal|history|lecture|high ?school|senior high)\b/i,
  },
];

const SUBJECT_DEFAULT_THEME: Record<string, { themeId: SlideThemeId; reason: string }> = {
  Science: { themeId: "matcha", reason: "Matcha Notebook (Canva Science standard)" },
  Mathematics: { themeId: "sunny", reason: "Sunny Classroom (Canva Math standard)" },
  English: { themeId: "lavender", reason: "Lavender Clouds (Canva Language Arts standard)" },
  Filipino: { themeId: "peach", reason: "Peach Blossom (Canva Filipino heritage warmth)" },
  "Araling Panlipunan": { themeId: "chalkboard", reason: "Cozy Chalkboard (Canva History standard)" },
  "Values Education (EsP)": { themeId: "peach", reason: "Peach Blossom (Canva warm classroom)" },
  MAPEH: { themeId: "sunny", reason: "Sunny Classroom (Canva vibrant creative standard)" },
  "TLE / ICT": { themeId: "matcha", reason: "Matcha Notebook (Canva crisp practical standard)" },
};

function extractTopic(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return "My Classroom Lesson";

  // Patterns like: "I need a PPT for this lesson: Photosynthesis for Grade 7"
  const colonMatch = cleaned.match(/(?:lesson|topic|ppt|presentation|deck|about|on)\s*[:\-–]\s*([^.!?\n]+)/i);
  if (colonMatch?.[1]) {
    return cleanTopicTail(colonMatch[1]);
  }

  const aboutMatch = cleaned.match(/(?:about|on|for)\s+([^,.!?\n]+)/i);
  if (aboutMatch?.[1]) {
    const candidate = cleanTopicTail(aboutMatch[1]);
    if (candidate.length >= 3 && !/^(this lesson|my class|grade \d+|elementary|high school)$/i.test(candidate)) {
      return candidate;
    }
  }

  return cleanTopicTail(cleaned.split(/[.!?\n]/)[0] || cleaned);
}

function cleanTopicTail(s: string): string {
  return s
    .replace(/\b(using|with|for)\s+(deped|ched|4as|5es|dlp|dll|ubd|obe|grade\s*\d+|elementary|high\s*school|kids|children|students|pupils|a\s+\w+\s+theme|sunny|pastel|chalkboard|botanical|taglish|filipino|bilingual).*$/i, "")
    .replace(/^(a|an|the)\s+(lesson|ppt|presentation|slide deck|lesson plan)\s+(about|on|for)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 64) || "My Classroom Lesson";
}

export function analyzePrompt(rawPrompt: string): PromptAnalysis {
  const text = rawPrompt.trim();

  // 1. Detect Grade Level & Audience (PH Elementary vs High School)
  let gradeLevel = "Grade 7";
  let audience: "Elementary" | "High School" = "High School";

  const gradeMatch = text.match(/\bgrade\s*(\d{1,2})\b/i);
  if (gradeMatch) {
    const n = Number(gradeMatch[1]);
    if (n >= 1 && n <= 6) {
      gradeLevel = `Grade ${n}`;
      audience = "Elementary";
    } else if (n >= 7 && n <= 10) {
      gradeLevel = `Grade ${n}`;
      audience = "High School";
    } else if (n === 11 || n === 12) {
      gradeLevel = `Grade ${n} (SHS)`;
      audience = "High School";
    }
  } else if (/\b(kinder|kindergarten)\b/i.test(text)) {
    gradeLevel = "Kindergarten";
    audience = "Elementary";
  } else if (/\b(elementary|elem|kids?|children|pupils?|primary)\b/i.test(text)) {
    gradeLevel = "Grade 4";
    audience = "Elementary";
  } else if (/\b(senior high|shs)\b/i.test(text)) {
    gradeLevel = "Grade 11 (SHS)";
    audience = "High School";
  } else if (/\b(high ?school|jhs|secondary|teens?)\b/i.test(text)) {
    gradeLevel = "Grade 8";
    audience = "High School";
  } else if (/\b(college|university|ched)\b/i.test(text)) {
    gradeLevel = "College / University";
    audience = "High School";
  }

  // 2. Detect Subject
  let subject = "Science";
  for (const rule of SUBJECT_RULES) {
    if (rule.pattern.test(text)) {
      subject = rule.subject;
      break;
    }
  }

  // 3. Detect Template
  let templateId: TemplateId = "4as";
  if (/\b5es?\b/i.test(text)) templateId = "5es";
  else if (/\bdlp\b|detailed lesson/i.test(text)) templateId = "dlp";
  else if (/\bdll\b|daily lesson log/i.test(text)) templateId = "dll";
  else if (/\bubd\b|understanding by design/i.test(text)) templateId = "ubd";
  else if (/\bobe\b|syllabus/i.test(text)) templateId = "obe";
  else if (/\bmodular|slm\b/i.test(text)) templateId = "modular";
  else if (/\b4as?\b/i.test(text)) templateId = "4as";

  // 4. Detect Language
  let language: LanguageOption = "English";
  if (/\b(bilingual|taglish|english and filipino|filipino and english)\b/i.test(text)) {
    language = "Bilingual";
  } else if (/\b(filipino|tagalog)\b/i.test(text) && !/\benglish\b/i.test(text)) {
    language = "Filipino";
  }

  // 5. Detect Canva-Inspired Design Theme
  let themeId: SlideThemeId = "matcha";
  let themeReason = "Matcha Notebook (Canva Classroom standard)";
  const explicitTheme = THEME_RULES.find((r) => r.pattern.test(text));
  if (explicitTheme) {
    themeId = explicitTheme.themeId;
    themeReason = explicitTheme.reason;
  } else if (audience === "Elementary" && subject !== "Science") {
    themeId = "sunny";
    themeReason = "Sunny Classroom (Canva Elementary standard)";
  } else if (SUBJECT_DEFAULT_THEME[subject]) {
    themeId = SUBJECT_DEFAULT_THEME[subject].themeId;
    themeReason = SUBJECT_DEFAULT_THEME[subject].reason;
  }

  // 6. Detect Voice Pitch & BGM Mood from prompt tone + audience
  let voicePitch = audience === "Elementary" ? 1.16 : 1.02;
  let voiceRate = audience === "Elementary" ? 0.96 : 1.0;
  let voiceLabel =
    audience === "Elementary"
      ? "Playful & Warm (Elementary)"
      : "Clear & Engaging (High School)";
  let bgmMood: "playful" | "calm" | "upbeat" =
    audience === "Elementary" ? "playful" : "calm";

  if (/\b(energetic|exciting|lively|fun|upbeat|game|animated)\b/i.test(text)) {
    voicePitch = 1.18;
    voiceRate = 1.04;
    voiceLabel = "Upbeat & Energetic";
    bgmMood = "upbeat";
  } else if (/\b(calm|gentle|story|storytelling|soft|soothing|poem|literature)\b/i.test(text)) {
    voicePitch = 0.96;
    voiceRate = 0.93;
    voiceLabel = "Calm Storytelling";
    bgmMood = "calm";
  } else if (/\b(deep|formal|serious|history|lecture)\b/i.test(text)) {
    voicePitch = 0.92;
    voiceRate = 0.96;
    voiceLabel = "Steady & Clear";
    bgmMood = "calm";
  }

  // 7. Detect if user explicitly mentioned demo video in prompt
  const wantsDemoVideo = /\b(video|demo|cartoon|animation|animate|present|presentation video)\b/i.test(text);

  return {
    topic: extractTopic(text),
    subject,
    gradeLevel,
    audience,
    templateId,
    language,
    themeId,
    themeReason,
    voicePitch,
    voiceRate,
    voiceLabel,
    bgmMood,
    wantsDemoVideo,
  };
}

export const DEFAULT_SCENE_TRANSITIONS: VideoTransition[] = [
  "zoom_in",
  "slide_left",
  "zoom_out",
  "slide_up",
  "fade",
];

export function assignSceneTransitions<T extends { transition?: VideoTransition }>(
  scenes: T[]
): (T & { transition: VideoTransition })[] {
  return scenes.map((sc, idx) => ({
    ...sc,
    transition: sc.transition ?? DEFAULT_SCENE_TRANSITIONS[idx % DEFAULT_SCENE_TRANSITIONS.length],
  }));
}
