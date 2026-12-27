import type {
  DemoScriptContent,
  GenerateDemoRequest,
  GenerateLessonPlanRequest,
  GeneratePresentationRequest,
  GenerateRequest,
  GenerationSource,
  LessonPlanContent,
  PresentationContent,
  RefineSectionRequest,
} from "./types";

async function callGenerateAPI<T>(
  req: GenerateRequest
): Promise<{ data: T; source: GenerationSource; message?: string }> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error("Internet connection required. YourFriendlyTurio works online only.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      throw new Error(
        errBody?.error || `Generation failed (HTTP ${res.status}). Please try again.`
      );
    }

    const json = (await res.json()) as {
      data?: T;
      source?: GenerationSource;
      message?: string;
    };
    if (!json.data) {
      throw new Error("Server returned an empty response. Please try again.");
    }
    return {
      data: json.data,
      source: json.source ?? "template",
      message: json.message,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out. Check your internet connection and try again.");
    }
    throw err instanceof Error
      ? err
      : new Error("Unable to reach the server. Check your internet connection.");
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateLessonPlanAI(
  req: GenerateLessonPlanRequest
): Promise<{ data: LessonPlanContent; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req);
}

export async function generatePresentationAI(
  req: GeneratePresentationRequest
): Promise<{ data: PresentationContent; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req);
}

export async function generateDemoScriptAI(
  req: GenerateDemoRequest
): Promise<{ data: DemoScriptContent; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req);
}

export async function refineSectionAI(
  req: RefineSectionRequest
): Promise<{ data: string[]; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req);
}
