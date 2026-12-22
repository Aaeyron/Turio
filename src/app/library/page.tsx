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

const EMOJIS = ["📚", "🌱", "🎤", "⭐", "🧪", "📐", "🎨", "🌏"];
const COLORS = ["#2F7D6D", "#7C6EE6", "#F07F6B", "#F4B942", "#4B8FCC"];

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
  const [newFolderColor, setNewFolderColor] = useState("#2F7D6D");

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
            My Academic Library
          </h1>
          <p className="text-sm font-medium text-[#6D625A]">
            One cozy home for all your lesson plans, slides, and demo scripts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowFolderForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white border-2 border-[#EFE6DA] px-4 py-2 text-xs font-extrabold text-[#2A2522] hover:border-[#2F7D6D] cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-[#2F7D6D]" />
            <span>New Folder</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm("Restore the sample Photosynthesis & Fractions starter kit?")) {
                restoreSeedData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFF6DF] border border-[#F5DF9E] px-3.5 py-2 text-xs font-extrabold text-[#7D5708] hover:brightness-97 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Samples</span>
          </button>
        </div>
      </div>

      {showFolderForm && (
        <form
          onSubmit={handleAddFolder}
          className="animate-turio-pop rounded-3xl border-2 border-[#C7E5DC] bg-[#E7F4F0]/55 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-[#1F5E50]">Create a folder</span>
            <button
              type="button"
              onClick={() => setShowFolderForm(false)}
              className="p-1 text-[#5C524A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="e.g., Practice Teaching 2"
              className="flex-1 rounded-2xl border border-[#C7E5DC] bg-white px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#2F7D6D]"
            />
            <button
              type="submit"
              className="rounded-2xl bg-[#2F7D6D] px-5 py-2.5 text-sm font-bold text-white shadow-pill cursor-pointer"
            >
              Save Folder
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              {EMOJIS.map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setNewFolderEmoji(em)}
                  className={cn(
                    "h-8 w-8 rounded-xl text-base transition cursor-pointer",
                    newFolderEmoji === em ? "bg-white shadow-xs ring-2 ring-[#2F7D6D]" : "hover:bg-white/60"
                  )}
                >
                  {em}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {COLORS.map((col) => (
                <button
                  type="button"
                  key={col}
                  onClick={() => setNewFolderColor(col)}
                  style={{ backgroundColor: col }}
                  className={cn(
                    "h-6 w-6 rounded-full cursor-pointer transition",
                    newFolderColor === col && "ring-2 ring-offset-2 ring-[#2A2522]"
                  )}
                  aria-label={`Color ${col}`}
                />
              ))}
            </div>
          </div>
        </form>
      )}

      {/* Folder Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFolderFilter("all")}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-extrabold transition cursor-pointer",
            folderFilter === "all"
              ? "bg-[#2A2522] text-white border-[#2A2522]"
              : "bg-white text-[#5C524A] border-[#EFE6DA] hover:bg-[#F7F0E6]"
          )}
        >
          <Folder className="w-3.5 h-3.5" />
          <span>All Folders ({documents.length})</span>
        </button>
        {folders.map((folder) => {
          const count = documents.filter((d) => d.folderId === folder.id).length;
          return (
            <button
              type="button"
              key={folder.id}
              onClick={() => setFolderFilter(folder.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-extrabold transition cursor-pointer",
                folderFilter === folder.id
                  ? "bg-[#E7F4F0] text-[#1F5E50] border-[#2F7D6D]"
                  : "bg-white text-[#5C524A] border-[#EFE6DA] hover:bg-[#F7F0E6]"
              )}
            >
              <span>{folder.emoji}</span>
              <span>{folder.name}</span>
              <span className="opacity-65">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search & Type Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7E73]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lesson plans, topics, tags..."
            className="w-full rounded-2xl border border-[#EFE6DA] bg-white pl-10 pr-4 py-2.5 text-sm font-semibold text-[#2A2522] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#2F7D6D]"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all", label: "All" },
            { id: "lesson_plan", label: "Plans" },
            { id: "presentation", label: "Slides" },
            { id: "demo_script", label: "Demos" },
            { id: "fav", label: "★ Starred" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setTypeFilter(tab.id as typeof typeFilter)}
              className={cn(
                "shrink-0 rounded-2xl px-3.5 py-2 text-xs font-extrabold border transition cursor-pointer",
                typeFilter === tab.id
                  ? "bg-[#2F7D6D] text-white border-[#2F7D6D]"
                  : "bg-white text-[#5C524A] border-[#EFE6DA] hover:bg-[#F7F0E6]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-[#E5DACB] bg-white p-10 text-center flex flex-col items-center gap-3">
          <TurioMascot mood="thinking" size={76} />
          <h3 className="font-display text-lg font-bold text-[#2A2522]">
            Nothing matched just yet!
          </h3>
          <p className="text-xs font-medium text-[#6D625A] max-w-xs">
            Try clearing your search filter or create a brand-new lesson plan, deck, or demo script.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => {
            const meta = docTypeMeta(doc.type);
            const folder = folders.find((f) => f.id === doc.folderId);
            return (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-3xl border border-[#EFE6DA] bg-white p-4 shadow-cozy transition hover:border-[#2F7D6D]/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold",
                        meta.badgeClass
                      )}
                    >
                      {meta.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(doc.id)}
                      className="rounded-full p-1 hover:bg-[#FFF6DF] cursor-pointer"
                      aria-label="Toggle favorite"
                    >
                      <Star
                        className={cn(
                          "w-4 h-4",
                          doc.favorite
                            ? "fill-[#F4B942] text-[#F4B942]"
                            : "text-[#B5A99E]"
                        )}
                      />
                    </button>
                  </div>

                  <Link href={`${meta.href}/${doc.id}`} className="block group">
                    <h3 className="font-display text-base font-bold text-[#2A2522] group-hover:text-[#2F7D6D] line-clamp-2">
                      {doc.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6D625A] line-clamp-2">
                      {doc.description}
                    </p>
                  </Link>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {folder && (
                      <span className="rounded-lg bg-[#F7F0E6] px-2 py-0.5 text-[10px] font-bold text-[#5C524A]">
                        {folder.emoji} {folder.name}
                      </span>
                    )}
                    {doc.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-[#FFFBF5] border border-[#EFE6DA] px-2 py-0.5 text-[10px] font-bold text-[#7A6F66]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#F6EFE6] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#8C7E73]">
                    {formatRelativeDate(doc.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateDocument(doc.id)}
                      className="rounded-xl p-1.5 text-[#6D625A] hover:bg-[#F7F0E6] hover:text-[#2A2522] cursor-pointer"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete "${doc.title}"?`)) {
                          deleteDocumentById(doc.id);
                        }
                      }}
                      className="rounded-xl p-1.5 text-[#6D625A] hover:bg-[#FFECE8] hover:text-[#B94C38] cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
