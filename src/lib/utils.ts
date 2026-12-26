export function createId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-3)}`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function safeFilename(title: string, ext: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 52);
  return `${cleaned || "turio-document"}.${ext}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function docTypeMeta(type: "lesson_plan" | "presentation" | "demo_script") {
  switch (type) {
    case "lesson_plan":
      return {
        label: "Lesson plan",
        shortLabel: "Plan",
        href: "/plans",
        badgeTone: "primary" as const,
        badgeClass: "bg-primary-container text-on-primary-container",
      };
    case "presentation":
      return {
        label: "Slide deck",
        shortLabel: "Slides",
        href: "/slides",
        badgeTone: "tertiary" as const,
        badgeClass: "bg-tertiary-container text-on-tertiary-container",
      };
    case "demo_script":
      return {
        label: "Demo script",
        shortLabel: "Demo",
        href: "/demos",
        badgeTone: "coral" as const,
        badgeClass: "bg-coral-container text-on-coral-container",
      };
  }
}
