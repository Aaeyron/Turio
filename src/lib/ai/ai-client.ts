import type {
  CartoonVideoPlan,
  DemoScriptContent,
  GenerateCartoonVideoRequest,
  GenerateDemoRequest,
  GenerateLessonPlanRequest,
  GeneratePresentationRequest,
  GenerateRequest,
  GenerationSource,
  LanguageOption,
  LessonPlanContent,
  PresentationContent,
  RefineSectionRequest,
  SourceBrief,
} from "@/lib/core/types";

async function callGenerateAPI<T>(
  req: GenerateRequest
): Promise<{ data: T; source: GenerationSource; message?: string }> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error("Internet connection required. YourFriendlyTurio works online only.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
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

/** Resize an uploaded photo client-side (max 1600px wide, JPEG ~82%) for fast uploads. */
export async function compressPhotoForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const cleanName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
          resolve(new File([blob], cleanName, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.82
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export async function ingestPhotosAI(params: {
  photos: File[];
  language: LanguageOption;
  consentAccepted: boolean;
  apiKeyOverride?: string;
}): Promise<{ data: SourceBrief; message?: string }> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error("Internet connection required to read uploaded photos.");
  }
  const compressed = await Promise.all(params.photos.map(compressPhotoForUpload));
  const form = new FormData();
  for (const file of compressed) {
    form.append("photos", file);
  }
  form.append("language", params.language);
  form.append("consentAccepted", String(params.consentAccepted));
  if (params.apiKeyOverride) {
    form.append("apiKeyOverride", params.apiKeyOverride);
  }

  const res = await fetch("/api/ingest", {
    method: "POST",
    body: form,
  });
  const json = (await res.json().catch(() => null)) as {
    data?: SourceBrief;
    message?: string;
    error?: string;
  } | null;

  if (!res.ok || !json?.data) {
    throw new Error(json?.error || `Could not read photos (HTTP ${res.status}).`);
  }
  return { data: json.data, message: json.message };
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

export async function generateCartoonVideoAI(
  req: GenerateCartoonVideoRequest
): Promise<{ data: CartoonVideoPlan; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req);
}

export async function refineSectionAI(
  req: RefineSectionRequest
): Promise<{ data: string[]; source: GenerationSource; message?: string }> {
  return callGenerateAPI(req);
}
