import {
  generateOfflineDemoScript,
  generateOfflineLessonPlan,
  generateOfflinePresentation,
  generateOfflineRefinedItems,
} from "./ai-fallback";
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
  req: GenerateRequest,
  offlineMode: boolean,
  offlineFn: () => T
): Promise<{ data: T; source: GenerationSource; message?: string }> {
  const browserOffline = typeof navigator !== "undefined" && !navigator.onLine;
  if (offlineMode || browserOffline) {
    return {
      data: offlineFn(),
      source: "offline-template",
      message: "Generated offline with Turio's Smart Template Engine.",
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`API responded with ${res.status}`);
    }
    const json = (await res.json()) as {
      data?: T;
      source?: GenerationSource;
      message?: string;
    };
    if (!json.data) {
      throw new Error("Missing data payload");
    }
    return {
      data: json.data,
      source: json.source ?? "offline-template",
      message: json.message,
    };
  } catch {
    return {
      data: offlineFn(),
      source: "offline-template",
      message: "Used Turio's Smart Offline Generator (no AI key or connection needed).",
    };
  }
}

export async function generateLessonPlanAI(
  req: GenerateLessonPlanRequest,
  offlineMode = false
): Promise<{ data: LessonPlanContent; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req, offlineMode, () => generateOfflineLessonPlan(req));
}

export async function generatePresentationAI(
  req: GeneratePresentationRequest,
  offlineMode = false
): Promise<{ data: PresentationContent; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req, offlineMode, () => generateOfflinePresentation(req));
}

export async function generateDemoScriptAI(
  req: GenerateDemoRequest,
  offlineMode = false
): Promise<{ data: DemoScriptContent; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req, offlineMode, () => generateOfflineDemoScript(req));
}

export async function refineSectionAI(
  req: RefineSectionRequest,
  offlineMode = false
): Promise<{ data: string[]; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req, offlineMode, () => generateOfflineRefinedItems(req));
}
