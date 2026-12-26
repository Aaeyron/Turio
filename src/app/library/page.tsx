"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  FolderPlus,
  Star,
  Copy,
  Trash2,
  Folder,
  X,
  RotateCcw,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { DocumentType } from "@/lib/types";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/utils";
import { TurioMascot } from "@/components/TurioMascot";
import { Badge, Button, Card, EmptyState, PageHeader, fieldBaseClass } from "@/components/ui";

const EMOJIS = ["📚", "🌱", "🎤", "⭐", "🧪", "📐", "🎨", "🌏"];
const COLORS = ["#246A5B", "#5848B8", "#B84534", "#9A6300", "#A23468"];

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

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<DocumentType | "all" | "fav">("all");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderEmoji, setNewFolderEmoji] = useState("📚");
  const [newFolderColor, setNewFolderColor] = useState(COLORS[0]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (typeFilter === "fav" && !doc.favorite) return false;
      if (typeFilter !== "all" && typeFilter !== "fav" && doc.type !== typeFilter) return false;
      if (folderFilter !== "all" && doc.folderId !== folderFilter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [documents, folderFilter, query, typeFilter]);

  const handleAddFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName, newFolderEmoji, newFolderColor);
    setNewFolderName("");
    setShowFolderForm(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Library"
        subtitle="All your lesson plans, slide decks, and demo scripts organized in one place."
        action={
          <>
            <Button variant="outline" size="sm" onClick={() => setShowFolderForm((v) => !v)}>
              <FolderPlus className="w-4 h-4 text-primary" />
              <span>New folder</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (confirm("Restore the sample Photosynthesis & Fractions starter kit?")) {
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

      {showFolderForm && (
        <Card tone="primary" className="animate-turio-pop p-4 sm:p-5">
          <form onSubmit={handleAddFolder} className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Create a folder</span>
              <button
                type="button"
                onClick={() => setShowFolderForm(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface/30 cursor-pointer"
                aria-label="Close folder form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="new-folder-name" className="sr-only">Folder name</label>
              <input
                id="new-folder-name"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="e.g., Practice Teaching 2"
                className={cn(fieldBaseClass, "bg-surface-container-lowest flex-1")}
              />
              <Button type="submit">Save folder</Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1">
                {EMOJIS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => setNewFolderEmoji(em)}
                    className={cn(
                      "h-9 w-9 rounded-full text-base transition cursor-pointer",
                      newFolderEmoji === em ? "bg-surface-container-lowest ring-2 ring-primary" : "hover:bg-surface/40"
                    )}
                    aria-label={`Use emoji ${em}`}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {COLORS.map((col) => (
                  <button
                    type="button"
                    key={col}
                    onClick={() => setNewFolderColor(col)}
                    style={{ backgroundColor: col }}
                    className={cn(
                      "h-6 w-6 rounded-full cursor-pointer transition",
                      newFolderColor === col && "ring-2 ring-offset-2 ring-primary"
                    )}
                    aria-label={`Select color ${col}`}
                  />
                ))}
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Folder Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFolderFilter("all")}
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer",
            folderFilter === "all"
              ? "bg-on-surface text-surface border-on-surface"
              : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container-low"
          )}
        >
          <Folder className="w-3.5 h-3.5" />
          <span>All folders ({documents.length})</span>
        </button>
        {folders.map((folder) => {
          const count = documents.filter((d) => d.folderId === folder.id).length;
          return (
            <button
              type="button"
              key={folder.id}
              onClick={() => setFolderFilter(folder.id)}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer",
                folderFilter === folder.id
                  ? "bg-primary-container text-on-primary-container border-primary/40"
                  : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container-low"
              )}
            >
              <span>{folder.emoji}</span>
              <span>{folder.name}</span>
              <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search & Type Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
          <label htmlFor="library-search" className="sr-only">Search materials</label>
          <input
            id="library-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plans, decks, demo scripts, tags..."
            className={cn(fieldBaseClass, "pl-11 rounded-full bg-surface-container-lowest")}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all", label: "All" },
            { id: "lesson_plan", label: "Plans" },
            { id: "presentation", label: "Slides" },
            { id: "demo_script", label: "Demos" },
            { id: "fav", label: "Starred" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setTypeFilter(tab.id as typeof typeFilter)}
              className={cn(
                "min-h-10 shrink-0 rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer",
                typeFilter === tab.id
                  ? "bg-primary text-on-primary border-primary"
                  : "bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container-low"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<TurioMascot mood="thinking" size={72} />}
          title="Nothing matched your filter"
          description="Try clearing your search or start a fresh lesson plan, deck, or demo script."
          actionHref="/studio"
          actionLabel="Ask Turio"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => {
            const meta = docTypeMeta(doc.type);
            const folder = folders.find((f) => f.id === doc.folderId);
            return (
              <Card key={doc.id} className="p-5 flex flex-col justify-between hover:bg-surface-container-low transition">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge tone={meta.badgeTone}>{meta.label}</Badge>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(doc.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary-container cursor-pointer"
                      aria-label={doc.favorite ? "Remove star" : "Star item"}
                    >
                      <Star
                        className={cn(
                          "w-4 h-4",
                          doc.favorite ? "fill-secondary text-secondary" : "text-on-surface-variant"
                        )}
                      />
                    </button>
                  </div>

                  <Link href={`${meta.href}/${doc.id}`} className="block group">
                    <h3 className="font-display text-base font-bold text-on-surface group-hover:text-primary line-clamp-2">
                      {doc.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                      {doc.description}
                    </p>
                  </Link>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {folder && (
                      <Badge tone="neutral">
                        {folder.emoji} {folder.name}
                      </Badge>
                    )}
                    {doc.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-surface-container-low px-2 py-0.5 text-[11px] font-semibold text-on-surface-variant"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-outline-variant/60 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {formatRelativeDate(doc.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateDocument(doc.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
                      aria-label={`Duplicate ${doc.title}`}
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete "${doc.title}"?`)) {
                          deleteDocumentById(doc.id);
                        }
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-danger-container hover:text-on-danger-container cursor-pointer"
                      aria-label={`Delete ${doc.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
