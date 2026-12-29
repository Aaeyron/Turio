"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpenCheck,
  Clapperboard,
  Clock,
  Copy,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  Play,
  Presentation,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { SlideCanvas } from "@/components/workspace/SlideCanvas";
import { TurioCharacter } from "@/components/mascot/TurioCharacter";
import { loadCartoonVideos } from "@/lib/storage/cartoon-store";
import { getTemplateSpec } from "@/lib/core/templates";
import type {
  CartoonVideoPlan,
  LessonPlanDoc,
  PresentationDoc,
} from "@/lib/core/types";
import { cn, formatRelativeDate } from "@/lib/core/utils";
import {
  Badge,
  Button,
  EmptyState,
  PageHeader,
  fieldBaseClass,
} from "@/components/ui";

type LibraryTab = "all" | "lesson_plan" | "presentation" | "video" | "fav";

const PACING_BAR_TONES = [
  "bg-primary",
  "bg-primary/70",
  "bg-accent",
  "bg-primary/45",
  "bg-accent/70",
];

export default function LibraryPage() {
  const {
    documents,
    folders,
    toggleFavorite,
    duplicateDocument,
    deleteDocumentById,
    createFolder,
    restoreSeedData,
  } = useWorkspace();

  const [videos, setVideos] = useState<CartoonVideoPlan[]>([]);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<LibraryTab>("all");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  useEffect(() => {
    setVideos(loadCartoonVideos());
  }, []);

  // Keep Library focused on our 3-step core kit (Lesson Guides + Canva PPTs + Demo Videos)
  const coreDocs = useMemo(
    () =>
      documents.filter(
        (d): d is LessonPlanDoc | PresentationDoc =>
          d.type === "lesson_plan" || d.type === "presentation"
      ),
    [documents]
  );

  const planCount = useMemo(
    () => coreDocs.filter((d) => d.type === "lesson_plan").length,
    [coreDocs]
  );
  const slideCount = useMemo(
    () => coreDocs.filter((d) => d.type === "presentation").length,
    [coreDocs]
  );
  const favCount = useMemo(
    () => coreDocs.filter((d) => d.favorite).length,
    [coreDocs]
  );

  const filteredDocs = useMemo(() => {
    if (activeTab === "video") return [];
    const q = query.trim().toLowerCase();
    return coreDocs.filter((doc) => {
      if (activeTab === "fav" && !doc.favorite) return false;
      if (
        (activeTab === "lesson_plan" || activeTab === "presentation") &&
        doc.type !== activeTab
      ) {
        return false;
      }
      if (folderFilter !== "all" && doc.folderId !== folderFilter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [coreDocs, folderFilter, query, activeTab]);

  const filteredVideos = useMemo(() => {
    if (activeTab !== "all" && activeTab !== "video") return [];
    if (folderFilter !== "all") return [];
    const q = query.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q) ||
        v.audience.toLowerCase().includes(q)
    );
  }, [videos, activeTab, folderFilter, query]);

  const totalShown = filteredDocs.length + filteredVideos.length;

  const handleAddFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName.trim(), "Folder", "#1E4D3B");
    setNewFolderName("");
    setShowFolderForm(false);
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Library"
        subtitle="Your curated shelf of overall Lesson Planning Guides, Canva-standard PPT decks, and animated Demo Topic Videos."
        action={
          <>
            <Link
              href="/studio"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask Turio</span>
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowFolderForm((v) => !v)}
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>New folder</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (
                  confirm(
                    "Restore the sample Photosynthesis & Fractions starter kit?"
                  )
                ) {
                  restoreSeedData();
                }
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset samples</span>
            </Button>
          </>
        }
      />

      {/* Tasteful 3-Pillar Collection Summary Tiles */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {[
          {
            tab: "lesson_plan" as LibraryTab,
            label: "Lesson Guides",
            count: planCount,
            note: "DepEd & CHED templates",
            icon: BookOpenCheck,
          },
          {
            tab: "presentation" as LibraryTab,
            label: "Canva PPT Decks",
            count: slideCount,
            note: "Ready-made classroom slides",
            icon: Presentation,
          },
          {
            tab: "video" as LibraryTab,
            label: "Demo Topic Videos",
            count: videos.length,
            note: "Animated with SFX & voice",
            icon: Clapperboard,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          const active = activeTab === stat.tab;
          return (
            <button
              key={stat.tab}
              type="button"
              onClick={() => {
                setActiveTab(active ? "all" : stat.tab);
                if (stat.tab === "video") setFolderFilter("all");
              }}
              className={cn(
                "group flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer",
                active
                  ? "border-primary bg-primary-soft/60 shadow-[0_2px_10px_rgba(30,77,59,0.08)]"
                  : "border-border bg-surface-card hover:border-primary/40 hover:-translate-y-0.5"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                    active
                      ? "bg-primary text-on-primary"
                      : "bg-primary-soft text-primary group-hover:bg-primary group-hover:text-on-primary"
                  )}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink truncate">
                    {stat.label}
                  </div>
                  <div className="text-[11px] text-ink-muted truncate">
                    {stat.note}
                  </div>
                </div>
              </div>
              <span className="text-2xl font-bold tracking-tight text-primary tabular-nums">
                {stat.count}
              </span>
            </button>
          );
        })}
      </section>

      {/* Inline New Folder Form */}
      {showFolderForm && (
        <form
          onSubmit={handleAddFolder}
          className="animate-fade-in flex flex-col sm:flex-row gap-2 rounded-xl border border-primary/25 bg-surface-card p-3.5"
        >
          <label htmlFor="folder-name" className="sr-only">
            Folder name
          </label>
          <input
            id="folder-name"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="New folder name (e.g., Grade 7 Science Quarter 2)"
            className={cn(fieldBaseClass, "flex-1 bg-surface")}
          />
          <Button type="submit" size="sm">
            Create folder
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowFolderForm(false)}
            aria-label="Cancel"
          >
            <X className="w-4 h-4" />
          </Button>
        </form>
      )}

      {/* Tactile Folder Shelf Pills */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Folders
          </span>
          {folderFilter !== "all" && (
            <button
              type="button"
              onClick={() => setFolderFilter("all")}
              className="text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              Show all folders
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFolderFilter("all")}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition cursor-pointer",
              folderFilter === "all"
                ? "border-primary bg-primary text-on-primary"
                : "border-border bg-surface-card text-ink-muted hover:border-primary/40 hover:text-ink"
            )}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>All items</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                folderFilter === "all"
                  ? "bg-white/20 text-on-primary"
                  : "bg-surface-muted text-ink-muted"
              )}
            >
              {coreDocs.length}
            </span>
          </button>

          {folders.map((f) => {
            const count = coreDocs.filter((d) => d.folderId === f.id).length;
            const active = folderFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFolderFilter(active ? "all" : f.id);
                  if (activeTab === "video") setActiveTab("all");
                }}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition cursor-pointer",
                  active
                    ? "border-primary bg-primary-soft text-primary font-semibold"
                    : "border-border bg-surface-card text-ink-muted hover:border-primary/40 hover:text-ink"
                )}
              >
                <Folder className="w-3.5 h-3.5" />
                <span>{f.name}</span>
                <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search Bar + Tabs + Grid/List View Toggle */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
            <label htmlFor="lib-search" className="sr-only">
              Search library
            </label>
            <input
              id="lib-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lesson guides, Canva PPTs, or demo videos..."
              className={cn(fieldBaseClass, "pl-10 bg-surface-card")}
            />
          </div>

          <div
            className="inline-flex h-10 items-center rounded-lg border border-border bg-surface-card p-1 self-end sm:self-auto"
            role="group"
            aria-label="Layout view"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer",
                viewMode === "grid"
                  ? "bg-primary-soft text-primary font-semibold"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Gallery</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer",
                viewMode === "list"
                  ? "bg-primary-soft text-primary font-semibold"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Clean Category Tabs with Live Counts */}
        <div className="flex items-center justify-between gap-4 border-b border-border">
          <div className="flex gap-5 overflow-x-auto">
            {[
              { id: "all", label: "All", count: coreDocs.length + videos.length },
              { id: "lesson_plan", label: "Lesson guides", count: planCount },
              { id: "presentation", label: "Canva PPTs", count: slideCount },
              { id: "video", label: "Demo videos", count: videos.length },
              { id: "fav", label: "Starred", count: favCount },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as LibraryTab)}
                className={cn(
                  "inline-flex items-center gap-1.5 pb-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition cursor-pointer",
                  activeTab === tab.id
                    ? "border-primary text-primary font-semibold"
                    : "border-transparent text-ink-muted hover:text-ink"
                )}
              >
                <span>{tab.label}</span>
                <span className="text-[11px] opacity-75 tabular-nums">
                  ({tab.count})
                </span>
              </button>
            ))}
          </div>
          <span className="hidden sm:inline text-xs text-ink-muted tabular-nums pb-2">
            {totalShown} {totalShown === 1 ? "item" : "items"}
          </span>
        </div>
      </div>

      {/* Results — Visual Gallery Grid or Compact List */}
      {totalShown === 0 ? (
        <EmptyState
          title="No materials match your filter"
          description="Try clearing your search or prompt Turio to create a fresh Lesson Guide, Canva PPT, and Demo Video."
          actionHref="/studio"
          actionLabel="Ask Turio"
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Lesson Planning Guides & Canva PPT Decks */}
          {filteredDocs.map((doc) => {
            const folder = folders.find((f) => f.id === doc.folderId);
            const isPlan = doc.type === "lesson_plan";
            const href = isPlan ? `/plans/${doc.id}` : `/slides/${doc.id}`;

            return (
              <article
                key={doc.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-[0_6px_22px_rgba(29,42,36,0.06)]"
              >
                {/* Visual Preview Header */}
                <Link href={href} className="block">
                  {isPlan ? (
                    (() => {
                      const tpl = getTemplateSpec(doc.content.templateId);
                      const totalMins = doc.content.sections.reduce(
                        (s, sec) => s + (sec.durationMinutes || 0),
                        0
                      );
                      const base = Math.max(
                        totalMins,
                        doc.content.durationMinutes || 1
                      );
                      return (
                        <div className="relative h-40 border-b border-border bg-gradient-to-br from-[#F4F8F5] via-[#FAF7F2] to-[#E7F0EA] p-4 flex flex-col justify-between">
                          <div className="flex items-center justify-between gap-2">
                            <Badge tone="primary">{tpl.shortName} Guide</Badge>
                            <span className="inline-flex items-center gap-1 rounded-full bg-surface-card/90 border border-border px-2 py-0.5 text-[10px] font-semibold text-ink-muted tabular-nums">
                              <Clock className="w-3 h-3 text-primary" />
                              {doc.content.durationMinutes} min
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <p className="text-[11px] font-semibold text-primary">
                              {doc.content.subject} · {doc.content.gradeLevel}
                            </p>
                            <p className="text-xs text-ink-muted line-clamp-2 leading-snug">
                              {doc.content.learningCompetency}
                            </p>
                          </div>

                          {/* Mini Pacing Strip Preview */}
                          <div className="space-y-1">
                            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-muted gap-0.5">
                              {doc.content.sections.map((sec, idx) => (
                                <div
                                  key={sec.id}
                                  style={{
                                    width: `${
                                      ((sec.durationMinutes || 5) / base) * 100
                                    }%`,
                                  }}
                                  className={cn(
                                    "h-full",
                                    PACING_BAR_TONES[
                                      idx % PACING_BAR_TONES.length
                                    ]
                                  )}
                                />
                              ))}
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-ink-muted">
                              <span>{doc.content.objectives.length} objectives</span>
                              <span>{doc.content.sections.length} stages</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="relative border-b border-border bg-surface-muted/40 p-3">
                      {doc.content.slides[0] && (
                        <SlideCanvas
                          slide={doc.content.slides[0]}
                          themeId={doc.content.themeId}
                          index={0}
                          total={doc.content.slides.length}
                          subject={doc.content.subject}
                          gradeLevel={doc.content.gradeLevel}
                          deckTitle={doc.title}
                          compact
                        />
                      )}
                      <span className="absolute right-4 top-4 rounded-full bg-surface-card/95 border border-border px-2 py-0.5 text-[10px] font-semibold text-primary shadow-2xs tabular-nums">
                        {doc.content.slides.length} slides
                      </span>
                    </div>
                  )}
                </Link>

                {/* Card Body */}
                <div className="flex-1 p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={href}
                      className="text-[15px] font-semibold text-ink group-hover:text-primary transition leading-snug line-clamp-2"
                    >
                      {doc.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(doc.id)}
                      className="h-7 w-7 shrink-0 flex items-center justify-center rounded-lg hover:bg-surface-muted cursor-pointer"
                      aria-label={doc.favorite ? "Remove star" : "Star item"}
                    >
                      <Star
                        className={cn(
                          "w-4 h-4",
                          doc.favorite
                            ? "fill-primary text-primary"
                            : "text-ink-muted"
                        )}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                    {doc.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <Badge tone={isPlan ? "primary" : "accent"}>
                      {isPlan ? "Lesson Guide" : "Canva PPT"}
                    </Badge>
                    {folder && (
                      <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-border">
                        {folder.name}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between gap-2 border-t border-border bg-surface/55 px-4 py-2.5">
                  <span className="text-[11px] text-ink-muted tabular-nums">
                    {formatRelativeDate(doc.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateDocument(doc.id)}
                      className="h-7 w-7 flex items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                      aria-label={`Duplicate ${doc.title}`}
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete "${doc.title}"?`))
                          deleteDocumentById(doc.id);
                      }}
                      className="h-7 w-7 flex items-center justify-center rounded-md text-ink-muted hover:bg-accent-soft hover:text-on-accent cursor-pointer"
                      aria-label={`Delete ${doc.title}`}
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={href}
                      className="ml-1 inline-flex h-7 items-center gap-1 rounded-md bg-primary-soft px-2.5 text-[11px] font-semibold text-primary hover:bg-primary hover:text-on-primary transition"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Animated Demo Topic Video Cards */}
          {filteredVideos.map((vid) => (
            <article
              key={vid.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-[0_6px_22px_rgba(29,42,36,0.06)]"
            >
              <Link
                href={`/videos?id=${encodeURIComponent(vid.id)}`}
                className="relative h-40 border-b border-border bg-gradient-to-br from-[#E8F3EC] via-[#FAF7F2] to-[#DCE8D9] p-4 flex items-center justify-center gap-4 overflow-hidden"
              >
                <TurioCharacter
                  mood={vid.scenes[0]?.mood ?? "wave"}
                  size={84}
                  className="shrink-0"
                />
                <div className="min-w-0 space-y-1.5">
                  <Badge tone="primary">Demo Video</Badge>
                  <p className="text-xs font-bold text-ink line-clamp-2 leading-snug">
                    {vid.scenes[0]?.boardText || vid.topic}
                  </p>
                  <p className="text-[10px] text-ink-muted tabular-nums">
                    {vid.scenes.length} animated scenes · {vid.totalSeconds}s
                  </p>
                </div>
                <span className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-on-primary shadow-sm group-hover:scale-105 transition">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              </Link>

              <div className="flex-1 p-4 space-y-2">
                <Link
                  href={`/videos?id=${encodeURIComponent(vid.id)}`}
                  className="text-[15px] font-semibold text-ink group-hover:text-primary transition leading-snug line-clamp-2 block"
                >
                  {vid.title}
                </Link>
                <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                  Zoom/slide/fade transitions with SFX, classroom BGM &{" "}
                  {vid.voiceLabel ?? `${vid.audience} voice`}.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <Badge tone="accent">{vid.audience}</Badge>
                  <Badge tone="neutral">{vid.aspectRatio}</Badge>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border bg-surface/55 px-4 py-2.5">
                <span className="text-[11px] text-ink-muted">
                  Ready to present
                </span>
                <Link
                  href={`/videos?id=${encodeURIComponent(vid.id)}`}
                  className="inline-flex h-7 items-center gap-1 rounded-md bg-primary-soft px-2.5 text-[11px] font-semibold text-primary hover:bg-primary hover:text-on-primary transition"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Watch</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Clean Editorial List View */
        <div className="rounded-2xl border border-border bg-surface-card divide-y divide-border overflow-hidden">
          {filteredDocs.map((doc) => {
            const isPlan = doc.type === "lesson_plan";
            const href = isPlan ? `/plans/${doc.id}` : `/slides/${doc.id}`;
            const folder = folders.find((f) => f.id === doc.folderId);
            return (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-surface/70 transition"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    {isPlan ? (
                      <BookOpenCheck className="w-4 h-4" />
                    ) : (
                      <Presentation className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={href}
                        className="text-sm font-semibold text-ink hover:text-primary transition truncate"
                      >
                        {doc.title}
                      </Link>
                      <Badge tone={isPlan ? "primary" : "accent"}>
                        {isPlan ? "Lesson Guide" : "Canva PPT"}
                      </Badge>
                      {folder && (
                        <span className="text-xs text-ink-muted">
                          {folder.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted truncate">
                      {doc.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs text-ink-muted mr-2 tabular-nums">
                    {formatRelativeDate(doc.updatedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(doc.id)}
                    className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-surface-muted cursor-pointer"
                    aria-label={doc.favorite ? "Remove star" : "Star item"}
                  >
                    <Star
                      className={cn(
                        "w-4 h-4",
                        doc.favorite
                          ? "fill-primary text-primary"
                          : "text-ink-muted"
                      )}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateDocument(doc.id)}
                    className="h-8 w-8 flex items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
                    aria-label={`Duplicate ${doc.title}`}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Delete "${doc.title}"?`))
                        deleteDocumentById(doc.id);
                    }}
                    className="h-8 w-8 flex items-center justify-center rounded-md text-ink-muted hover:bg-accent-soft hover:text-on-accent cursor-pointer"
                    aria-label={`Delete ${doc.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredVideos.map((vid) => (
            <div
              key={vid.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-surface/70 transition"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Clapperboard className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/videos?id=${encodeURIComponent(vid.id)}`}
                      className="text-sm font-semibold text-ink hover:text-primary transition truncate"
                    >
                      {vid.title}
                    </Link>
                    <Badge tone="primary">Demo Video</Badge>
                    <Badge tone="accent">{vid.audience}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted truncate">
                    {vid.scenes.length} scenes · {vid.totalSeconds}s ·{" "}
                    {vid.voiceLabel ?? `${vid.audience} voice`}
                  </p>
                </div>
              </div>

              <Link
                href={`/videos?id=${encodeURIComponent(vid.id)}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary-soft px-3 text-xs font-semibold text-primary hover:bg-primary hover:text-on-primary transition shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Watch</span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
