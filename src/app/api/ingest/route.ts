import { NextRequest, NextResponse } from "next/server";
import type { LanguageOption, SourceBrief } from "@/lib/core/types";
import { createId } from "@/lib/core/utils";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILES = 5;
const MAX_BYTES_PER_FILE = 4 * 1024 * 1024; // 4 MB after client compression

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

function buildFallbackBrief(fileNames: string[], language: LanguageOption): SourceBrief {
  return {
    id: createId("brief"),
    fileNames,
    detectedTitle: "Uploaded Lesson Material (Preview)",
    detectedSubject: "Science",
    suggestedGradeLevel: "Grade 7",
    language,
    summary:
      "Add a Google Gemini API key in Settings to read the exact text inside your uploaded photo(s). You can edit the details below right now to preview the full grounded flow.",
    keyConcepts: [
      {
        heading: "Core concept from Photo 1",
        explanation: "Edit this box with the main idea or definition shown in your uploaded image.",
        sourceLabel: fileNames[0] || "Photo 1",
      },
      {
        heading: "Key process or steps",
        explanation: "Add the ordered steps, rules, or vocabulary students need to understand.",
        sourceLabel: fileNames[1] || fileNames[0] || "Photo 1",
      },
    ],
    selectableExamples: [
      {
        id: createId("ex"),
        title: "Everyday classroom example",
        text: "Turn one real-life scenario from your uploaded lesson into a short cute cartoon video.",
        sourceLabel: fileNames[0] || "Photo 1",
        selectedForVideo: true,
      },
      {
        id: createId("ex"),
        title: "Quick check mini-story",
        text: "A playful 3-scene recap question helping students remember the key lesson point.",
        sourceLabel: fileNames[0] || "Photo 1",
        selectedForVideo: false,
      },
    ],
    warnings: [
      "Demo template mode active — no GEMINI_API_KEY configured, so live photo OCR did not run.",
    ],
    source: "template",
    createdAt: new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 });
  }

  const consent = formData.get("consentAccepted");
  if (consent !== "true") {
    return NextResponse.json(
      { error: "Please confirm the privacy notice before uploading photos." },
      { status: 400 }
    );
  }

  const rawFiles = formData
    .getAll("photos")
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (rawFiles.length === 0) {
    return NextResponse.json({ error: "Please attach at least one photo." }, { status: 400 });
  }
  if (rawFiles.length > MAX_FILES) {
    return NextResponse.json(
      { error: `Maximum ${MAX_FILES} photos per upload.` },
      { status: 400 }
    );
  }

  for (const f of rawFiles) {
    if (!ALLOWED_MIME.has(f.type)) {
      return NextResponse.json(
        { error: `Unsupported file type (${f.name}). Upload PNG, JPEG, or WebP photos only.` },
        { status: 400 }
      );
    }
    if (f.size > MAX_BYTES_PER_FILE) {
      return NextResponse.json(
        { error: `${f.name} is too large (max 4 MB per resized photo).` },
        { status: 413 }
      );
    }
  }

  const language = ((formData.get("language") as string) || "English") as LanguageOption;
  const apiKeyOverride = ((formData.get("apiKeyOverride") as string) || "").trim();
  const apiKey = (apiKeyOverride || process.env.GEMINI_API_KEY || "").trim();
  const fileNames = rawFiles.map((f) => f.name);

  if (!apiKey) {
    return NextResponse.json({
      data: buildFallbackBrief(fileNames, language),
      message: "Demo brief created — add a GEMINI_API_KEY in Settings for live photo reading.",
    });
  }

  try {
    // Convert images in memory only — discarded immediately after response
    const imageParts = await Promise.all(
      rawFiles.map(async (file) => {
        const bytes = await file.arrayBuffer();
        return {
          inlineData: {
            mimeType: file.type,
            data: Buffer.from(bytes).toString("base64"),
          },
        };
      })
    );

    const prompt = `You are Turio, an accurate educational document reader for teachers and student teachers.
Read ALL visible text, headings, definitions, formulas, and examples inside the attached ${rawFiles.length} photo(s) (labeled Photo 1..Photo ${rawFiles.length} in order).
Rules:
- Stay strictly grounded in what is visible in the photos. NEVER invent missing text or facts.
- If any area is blurry, cut off, or hard to read, note it honestly in "warnings".
- Output language preference: ${language}.
Return STRICT valid JSON matching:
{
  "detectedTitle": string,
  "detectedSubject": string,
  "suggestedGradeLevel": string,
  "summary": string (2-3 plain sentences summarizing the lesson content),
  "keyConcepts": [{ "heading": string, "explanation": string, "sourceLabel": string }],
  "selectableExamples": [{ "title": string, "text": string, "sourceLabel": string }],
  "warnings": string[]
}
Return ONLY JSON.`;

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, ...imageParts] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini error ${res.status}: ${errText.slice(0, 180)}`);
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error("Empty Gemini response");

    const parsed = extractJson(rawText) as {
      detectedTitle?: string;
      detectedSubject?: string;
      suggestedGradeLevel?: string;
      summary?: string;
      keyConcepts?: { heading: string; explanation: string; sourceLabel: string }[];
      selectableExamples?: { title: string; text: string; sourceLabel: string }[];
      warnings?: string[];
    };

    const brief: SourceBrief = {
      id: createId("brief"),
      fileNames,
      detectedTitle: parsed.detectedTitle?.trim() || "Uploaded Lesson Notes",
      detectedSubject: parsed.detectedSubject?.trim() || "General",
      suggestedGradeLevel: parsed.suggestedGradeLevel?.trim() || "Grade 7",
      language,
      summary: parsed.summary?.trim() || "Extracted content from your uploaded photo(s).",
      keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts.slice(0, 12) : [],
      selectableExamples: Array.isArray(parsed.selectableExamples)
        ? parsed.selectableExamples.slice(0, 8).map((ex, idx) => ({
            id: createId("ex"),
            title: ex.title || `Example ${idx + 1}`,
            text: ex.text || "",
            sourceLabel: ex.sourceLabel || `Photo ${Math.min(idx + 1, rawFiles.length)}`,
            selectedForVideo: idx < 2,
          }))
        : [],
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
      source: "gemini",
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({
      data: brief,
      message: `Read ${rawFiles.length} photo(s) with Gemini AI. Please review before generating.`,
    });
  } catch (err) {
    console.warn("Photo ingest fallback:", err);
    return NextResponse.json({
      data: {
        ...buildFallbackBrief(fileNames, language),
        warnings: [
          "Live photo reading was unavailable right now — edit the template below or check your Gemini API key.",
        ],
      },
      message: "Could not read photo live right now; loaded an editable review card.",
    });
  }
}
