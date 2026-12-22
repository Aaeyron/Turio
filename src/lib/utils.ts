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
        label: "Lesson Plan",
        shortLabel: "Plan",
        href: "/plans",
        badgeClass: "bg-[#E7F4F0] text-[#246658] border-[#C7E5DC]",
        iconColor: "#2F7D6D",
      };
    case "presentation":
      return {
        label: "Presentation",
        shortLabel: "Slides",
        href: "/slides",
        badgeClass: "bg-[#EFEFFD] text-[#5547B8] border-[#D6D2FA]",
        iconColor: "#7C6EE6",
      };
    case "demo_script":
      return {
        label: "Demo Script",
        shortLabel: "Demo",
        href: "/demos",
        badgeClass: "bg-[#FFECE8] text-[#B94C38] border-[#FAD1C8]",
        iconColor: "#F07F6B",
      };
  }
}
