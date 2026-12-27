"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, FolderPlus, Star, Copy, Trash2, RotateCcw, X } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { DocumentType } from "@/lib/core/types";
import { cn, docTypeMeta, formatRelativeDate } from "@/lib/core/utils";
import { Badge, Button, EmptyState, PageHeader, fieldBaseClass } from "@/components/ui";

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
    await createFolder(newFolderName, "Folder", "#2351F5");
    setNewFolderName("");
    setShowFolderForm(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Library"
        subtitle="Search, organize, and manage your saved lesson plans, slides, and demo scripts."
        action={
          <>
            <Button variant="secondary" size="sm" onClick={() => setShowFolderForm((v) => !v)}>
              <FolderPlus className="w-4 h-4" />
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
        <form onSubmit={handleAddFolder} className="animate-fade-in flex flex-col sm:flex-row gap-2 pb-4 border-b border-border">
          <label htmlFor="folder-name" className="sr-only">Folder name</label>
          <input
            id="folder-name"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name (e.g., Practice Teaching 2)"
            className={cn(fieldBaseClass, "flex-1")}
          />
          <Button type="submit">Create folder</Button>
          <Button type="button" variant="ghost" onClick={() => setShowFolderForm(false)} aria-label="Cancel">
            <X className="w-4 h-4" />
          </Button>
        </form>
      )}

      {/* Search & Simple Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
          <label htmlFor="lib-search" className="sr-only">Search library</label>
          <input
            id="lib-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, topic, or tag..."
            className={cn(fieldBaseClass, "pl-10")}
          />
        </div>
        <select
          aria-label="Filter by folder"
          value={folderFilter}
          onChange={(e) => setFolderFilter(e.target.value)}
          className={cn(fieldBaseClass, "sm:w-48")}
        >
          <option value="all">All folders ({documents.length})</option>
          {folders.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name} ({documents.filter((d) => d.folderId === f.id).length})
            </option>
          ))}
        </select>
      </div>

      {/* Underline Type Tabs */}
      <div className="flex gap-5 border-b border-border overflow-x-auto">
        {[
          { id: "all", label: "All" },
          { id: "lesson_plan", label: "Lesson plans" },
          { id: "presentation", label: "Slide decks" },
          { id: "demo_script", label: "Demo scripts" },
          { id: "fav", label: "Starred" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTypeFilter(tab.id as typeof typeFilter)}
            className={cn(
              "pb-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition cursor-pointer",
              typeFilter === tab.id ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No items match your filter"
          description="Try clearing your search or start a fresh lesson plan with Ask Turio."
          actionHref="/studio"
          actionLabel="Ask Turio"
        />
      ) : (
        <div className="divide-y divide-border border-b border-border">
          {filtered.map((doc) => {
            const meta = docTypeMeta(doc.type);
            const folder = folders.find((f) => f.id === doc.folderId);
            return (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 hover:bg-surface-muted/50 -mx-3 px-3 rounded-lg transition"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`${meta.href}/${doc.id}`}
                      className="text-[15px] font-semibold text-ink hover:text-primary transition truncate"
                    >
                      {doc.title}
                    </Link>
                    <Badge tone={meta.badgeTone}>{meta.shortLabel}</Badge>
                    {folder && <span className="text-xs text-ink-muted">{folder.name}</span>}
                  </div>
                  <p className="text-xs text-ink-muted truncate">{doc.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-ink-muted mr-2">
                    {formatRelativeDate(doc.updatedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(doc.id)}
                    className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-surface-muted cursor-pointer"
                    aria-label={doc.favorite ? "Remove star" : "Star item"}
                  >
                    <Star className={cn("w-4 h-4", doc.favorite ? "fill-accent text-accent" : "text-ink-muted")} />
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
                      if (confirm(`Delete "${doc.title}"?`)) deleteDocumentById(doc.id);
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
        </div>
      )}
    </div>
  );
}
