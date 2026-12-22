import { NextRequest, NextResponse } from "next/server";
import {
  generateOfflineDemoScript,
  generateOfflineLessonPlan,
  generateOfflinePresentation,
  generateOfflineRefinedItems,
} from "@/lib/ai-fallback";
import type { GenerateRequest } from "@/lib/types";
import { getTemplateSpec } from "@/lib/templates";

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

function buildPrompt(req: GenerateRequest): string {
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
Notes: ${req.extraNotes || "Keep activities engaging, warm, and friendly to low-resource classrooms."}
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
Outline hints: ${req.outlineHints || "Include a hook, core explanation, interactive activity, quick check quiz, and wrap-up."}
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
Linked slides: ${(req.slideTitles || []).join(", ")}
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
      source: "offline-template",
      message: "Generated with Turio's Smart Template Engine. Add a GEMINI_API_KEY anytime for live AI!",
    });
  }

  try {
    const rawText = await callGemini(buildPrompt(req), apiKey);
    const parsed = extractJson(rawText) as Record<string, unknown>;
    const data = req.kind === "refine_section" ? (parsed.items ?? getFallback(req)) : parsed;

    return NextResponse.json({
      data,
      source: "gemini",
      message: "Generated live with Google Gemini AI ✨",
    });
  } catch (err) {
    console.warn("Gemini generation fallback:", err);
    return NextResponse.json({
      data: getFallback(req),
      source: "offline-template",
      message: "Gemini was unavailable right now — fell back smoothly to Turio's Smart Template Engine.",
    });
  }
}
