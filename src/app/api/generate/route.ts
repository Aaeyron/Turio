import { NextRequest, NextResponse } from "next/server";
import {
  generateOfflineDemoScript,
  generateOfflineLessonPlan,
  generateOfflinePresentation,
  generateOfflineRefinedItems,
} from "@/lib/ai/ai-fallback";
import type {
  CartoonBackdrop,
  CartoonMood,
  CartoonProp,
  CartoonVideoPlan,
  GenerateCartoonVideoRequest,
  GenerateRequest,
} from "@/lib/core/types";
import { getTemplateSpec } from "@/lib/core/templates";
import { createId } from "@/lib/core/utils";

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini error ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

function buildCartoonVideoFallback(req: GenerateCartoonVideoRequest): CartoonVideoPlan {
  const topic = req.topic.trim() || "Today's Lesson";
  const isElem = req.audience === "Elementary";
  const moods: CartoonMood[] = ["wave", "curious", "explain", "point", "celebrate"];
  const backdrops: CartoonBackdrop[] = [
    "sunny_meadow",
    "forest_classroom",
    "warm_chalkboard",
    "notebook_desk",
    "forest_classroom",
  ];
  const props: CartoonProp[] = ["star", "question", "bulb", "book", "heart"];

  const scenes =
    req.videoKind === "example_clip" && req.selectedExamples?.length
      ? req.selectedExamples.slice(0, 2).flatMap((ex, idx) => [
          {
            id: createId("sc"),
            order: idx * 2 + 1,
            title: ex.title,
            durationSeconds: 10,
            mood: "curious" as CartoonMood,
            backdrop: (idx % 2 === 0 ? "sunny_meadow" : "notebook_desk") as CartoonBackdrop,
            narration: isElem
              ? `Hi friends! Let's look at a fun example: ${ex.title}!`
              : `Let's picture a real-life example of ${topic}: ${ex.title}.`,
            captionText: `${ex.title}`,
            boardText: ex.text.slice(0, 90),
            propIcon: "question" as CartoonProp,
          },
          {
            id: createId("sc"),
            order: idx * 2 + 2,
            title: "Why it matters",
            durationSeconds: 12,
            mood: "celebrate" as CartoonMood,
            backdrop: "warm_chalkboard" as CartoonBackdrop,
            narration: isElem
              ? `Aha! That's how ${topic} works right around us every day. Great job!`
              : `See how cleanly ${topic} connects to everyday life? Keep that picture in mind!`,
            captionText: `${topic} in everyday life`,
            boardText: `Key takeaway: ${topic}`,
            propIcon: "bulb" as CartoonProp,
          },
        ])
      : [
          {
            id: createId("sc"),
            order: 1,
            title: "Say hi to Turio!",
            durationSeconds: 9,
            mood: moods[0],
            backdrop: backdrops[0],
            narration: isElem
              ? `Hello little explorers! I'm Turio, and today we're going on an adventure about ${topic}!`
              : `Hey ${req.gradeLevel}! I'm Turio. Let's make ${topic} simple, fun, and easy to remember.`,
            captionText: `Welcome! Today: ${topic}`,
            boardText: topic,
            propIcon: props[0],
          },
          {
            id: createId("sc"),
            order: 2,
            title: "Big Wonder Question",
            durationSeconds: 10,
            mood: moods[1],
            backdrop: backdrops[1],
            narration: `Before we start, have you ever wondered how ${topic} shows up in real life?`,
            captionText: `How does ${topic} show up around us?`,
            boardText: `Think about it: Where do we see ${topic}?`,
            propIcon: props[1],
          },
          {
            id: createId("sc"),
            order: 3,
            title: "Simple Explanation",
            durationSeconds: 14,
            mood: moods[2],
            backdrop: backdrops[2],
            narration: req.sourceContext
              ? `Here's the key idea from your lesson: ${req.sourceContext.slice(0, 140)}.`
              : `${topic} becomes super easy when we break it into small, clear pieces and connect each one to what you know.`,
            captionText: `Breaking ${topic} into bite-sized ideas`,
            boardText: `${req.subject} · ${req.gradeLevel}`,
            propIcon: props[2],
          },
          {
            id: createId("sc"),
            order: 4,
            title: "Classroom Check",
            durationSeconds: 11,
            mood: moods[3],
            backdrop: backdrops[3],
            narration: `Turn to a seatmate and share one example of ${topic} in your own words!`,
            captionText: `Share 1 example with a partner!`,
            boardText: `Pair share · 30 seconds`,
            propIcon: props[3],
          },
          {
            id: createId("sc"),
            order: 5,
            title: "You Did It!",
            durationSeconds: 9,
            mood: moods[4],
            backdrop: backdrops[4],
            narration: `Awesome job today! Remember the big idea of ${topic}, and see you in our next class!`,
            captionText: `Great work learning ${topic}!`,
            boardText: `⭐ Lesson complete!`,
            propIcon: props[4],
          },
        ];

  return {
    id: createId("vid"),
    videoKind: req.videoKind,
    audience: req.audience,
    aspectRatio: "16:9",
    title:
      req.videoKind === "example_clip"
        ? `${topic} — cute example clip`
        : `${topic} — Turio cartoon demo`,
    topic,
    scenes,
    totalSeconds: scenes.reduce((sum, s) => sum + s.durationSeconds, 0),
    createdAt: new Date().toISOString(),
  };
}

function buildPrompt(req: GenerateRequest): string {
  const sourceBlock =
    "sourceContext" in req && req.sourceContext
      ? `\nGROUNDING SOURCE (extracted from the user's uploaded photo/notes — stay accurate to this):\n${req.sourceContext}\n`
      : "";

  if (req.kind === "lesson_plan") {
    const tpl = getTemplateSpec(req.templateId);
    return `You are YourFriendlyTurio, a warm, encouraging academic assistant for Education students (including Filipino pre-service teachers).
Generate a structured ${tpl.name} (${tpl.shortName}) lesson plan as STRICT valid JSON matching this schema:
{
  "templateId": "${req.templateId}",
  "subject": string,
  "gradeLevel": string,
  "quarterOrTerm": string,
  "durationMinutes": number,
  "instructionalApproach": string,
  "language": "${req.language}",
  "learningCompetency": string,
  "objectives": string[] (3-4 measurable Bloom's objectives),
  "materials": string[] (include low-tech / printable backups),
  "sections": [{ "id": string, "title": string, "subtitle": string, "durationMinutes": number, "items": string[], "teacherNote": string }],
  "assessmentNotes": string,
  "assignment": string,
  "reflectionPrompt": string${
    req.templateId === "dll"
      ? `, "weeklyDays": [{ "day": "Monday".."Friday", "focus": string, "activity": string, "assessment": string }]`
      : ""
  }
}
Required sections: ${tpl.sections.map((s) => s.title).join(", ")}.
Topic: ${req.topic}
Subject: ${req.subject}
Grade Level: ${req.gradeLevel}
Duration: ${req.durationMinutes} minutes
Approach: ${req.instructionalApproach}
Language: ${req.language}
Competency: ${req.learningCompetency || "Derive an appropriate curriculum competency."}
Custom Objectives: ${req.customObjectives || "Create measurable objectives."}
Notes: ${req.extraNotes || "Keep activities engaging, warm, and friendly to low-resource classrooms."}${sourceBlock}
Return ONLY JSON.`;
  }

  if (req.kind === "presentation") {
    return `You are YourFriendlyTurio, designing a cheerful, classroom-ready PowerPoint slide deck for an Education student.
Return STRICT valid JSON matching:
{
  "themeId": "${req.themeId}",
  "subject": "${req.subject}",
  "gradeLevel": "${req.gradeLevel}",
  "language": "${req.language}",
  "slides": [
    {
      "id": string,
      "layout": "title" | "objectives" | "bullets" | "two_column" | "activity" | "quiz" | "summary",
      "title": string,
      "subtitle": string,
      "bullets": string[] (concise, max 4 bullets per slide),
      "rightColumn": string[] (only for two_column layout),
      "speakerNotes": string (friendly cue for the student teacher),
      "visualHint": string,
      "durationSeconds": number
    }
  ]
}
Topic: ${req.topic}
Slide count: ${req.slideCount}
Language: ${req.language}
Objectives: ${(req.objectives || []).join("; ") || "Infer clear lesson objectives."}
Outline hints: ${req.outlineHints || "Include a hook, core explanation, interactive activity, quick check quiz, and wrap-up."}${sourceBlock}
Return ONLY JSON.`;
  }

  if (req.kind === "demo_script") {
    return `You are YourFriendlyTurio, coaching a future educator for a teaching demonstration!
Return STRICT valid JSON matching:
{
  "subject": "${req.subject}",
  "gradeLevel": "${req.gradeLevel}",
  "totalMinutes": ${req.totalMinutes},
  "teachingStyle": "${req.teachingStyle}",
  "language": "${req.language}",
  "openingAffirmation": string,
  "phases": [
    {
      "id": string,
      "phaseName": string,
      "minutes": number,
      "teacherScript": string (exact quoted friendly teacher dialogue),
      "expectedStudentResponse": string,
      "slideOrBoardCue": string,
      "classroomTip": string
    }
  ],
  "materialsChecklist": [{ "id": string, "label": string, "checked": false }],
  "rubricFocus": string[],
  "closingReflection": string
}
Ensure phase minutes sum cleanly to ${req.totalMinutes}.
Topic: ${req.topic}
Language: ${req.language}
Linked objectives: ${(req.objectives || []).join("; ")}
Linked sections: ${(req.sectionTitles || []).join(", ")}
Linked slides: ${(req.slideTitles || []).join(", ")}${sourceBlock}
Return ONLY JSON.`;
  }

  if (req.kind === "cartoon_video") {
    return `You are Turio, a friendly cartoon sprout-owl host creating a CUTE, ENTERTAINING educational video storyboard for ${req.audience} learners.
Follow Mayer's Cognitive Theory of Multimedia Learning: short conversational lines, clean board text, zero clutter, and bite-sized scenes (8-14 seconds each).
Return STRICT valid JSON matching:
{
  "title": string,
  "scenes": [
    {
      "id": string,
      "order": number,
      "title": string,
      "durationSeconds": number (8-14),
      "mood": "wave" | "explain" | "think" | "point" | "celebrate" | "curious",
      "backdrop": "forest_classroom" | "warm_chalkboard" | "notebook_desk" | "sunny_meadow",
      "narration": string (warm, playful, easy to speak aloud, 1-2 short sentences),
      "captionText": string (short punchy subtitle, max 10 words),
      "boardText": string (clean key term, formula, or prompt shown on the cartoon board),
      "propIcon": "book" | "pencil" | "bulb" | "leaf" | "star" | "chart" | "heart" | "question"
    }
  ]
}
Scene count: ${req.videoKind === "example_clip" ? "3-4" : "5-6"}.
Topic: ${req.topic}
Subject: ${req.subject}
Grade Level: ${req.gradeLevel}
Language: ${req.language}
Examples to feature: ${JSON.stringify(req.selectedExamples || [])}${sourceBlock}
Return ONLY JSON.`;
  }

  return `You are YourFriendlyTurio refining one section of a lesson plan.
Topic: ${req.topic} (${req.subject}, ${req.gradeLevel})
Section: ${req.sectionTitle}
Language: ${req.language}
Current items: ${JSON.stringify(req.currentItems)}
Student instruction: ${req.instruction}
Return STRICT JSON: { "items": string[] } with 3-5 clear, encouraging, classroom-ready steps.`;
}

function getFallback(req: GenerateRequest) {
  if (req.kind === "lesson_plan") return generateOfflineLessonPlan(req);
  if (req.kind === "presentation") return generateOfflinePresentation(req);
  if (req.kind === "demo_script") return generateOfflineDemoScript(req);
  if (req.kind === "cartoon_video") return buildCartoonVideoFallback(req);
  return generateOfflineRefinedItems(req);
}

export async function POST(request: NextRequest) {
  let req: GenerateRequest;
  try {
    req = (await request.json()) as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const apiKey = (req.apiKeyOverride || process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    return NextResponse.json({
      data: getFallback(req),
      source: "template",
      message: "Generated with Turio's server template engine. Add a GEMINI_API_KEY in Settings for live Gemini AI.",
    });
  }

  try {
    const rawText = await callGemini(buildPrompt(req), apiKey);
    const parsed = extractJson(rawText) as Record<string, unknown>;

    let data: unknown;
    if (req.kind === "refine_section") {
      data = parsed.items ?? getFallback(req);
    } else if (req.kind === "cartoon_video") {
      const fallback = buildCartoonVideoFallback(req);
      const scenes =
        Array.isArray(parsed.scenes) && parsed.scenes.length > 0
          ? parsed.scenes.map((raw: Record<string, unknown>, idx: number) => ({
              id: typeof raw.id === "string" ? raw.id : createId("sc"),
              order: idx + 1,
              title: typeof raw.title === "string" && raw.title.trim() ? raw.title : `Scene ${idx + 1}`,
              durationSeconds: Number(raw.durationSeconds) || 10,
              mood: (["wave", "explain", "think", "point", "celebrate", "curious"].includes(String(raw.mood))
                ? raw.mood
                : fallback.scenes[idx % fallback.scenes.length].mood) as CartoonMood,
              backdrop: (["forest_classroom", "warm_chalkboard", "notebook_desk", "sunny_meadow"].includes(
                String(raw.backdrop)
              )
                ? raw.backdrop
                : fallback.scenes[idx % fallback.scenes.length].backdrop) as CartoonBackdrop,
              narration: typeof raw.narration === "string" ? raw.narration : "",
              captionText: typeof raw.captionText === "string" ? raw.captionText : "",
              boardText: typeof raw.boardText === "string" ? raw.boardText : undefined,
              propIcon: (["book", "pencil", "bulb", "leaf", "star", "chart", "heart", "question"].includes(
                String(raw.propIcon)
              )
                ? raw.propIcon
                : "star") as CartoonProp,
            }))
          : fallback.scenes;
      data = {
        ...fallback,
        title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title : fallback.title,
        scenes,
        totalSeconds: scenes.reduce((sum, s) => sum + s.durationSeconds, 0),
      } satisfies CartoonVideoPlan;
    } else {
      data = parsed;
    }

    return NextResponse.json({
      data,
      source: "gemini",
      message: "Generated live with Google Gemini AI.",
    });
  } catch (err) {
    console.warn("Gemini generation fallback:", err);
    return NextResponse.json({
      data: getFallback(req),
      source: "template",
      message: "Gemini was unavailable right now — used Turio's server template engine.",
    });
  }
}
