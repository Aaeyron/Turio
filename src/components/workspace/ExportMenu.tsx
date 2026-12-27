"use client";

import React, { useState } from "react";
import { Download, FileText, Presentation, FileDown, Loader2, ChevronDown } from "lucide-react";
import {
  exportDemoScriptDocx,
  exportDemoScriptPdf,
  exportLessonPlanDocx,
  exportLessonPlanPdf,
  exportPresentationPdf,
  exportPresentationPptx,
} from "@/lib/core/exporters";
import type { WorkspaceDocument } from "@/lib/core/types";
import { useToast } from "@/components/providers/ToastProvider";
import { cn } from "@/lib/core/utils";

export function ExportMenu({ doc, className }: { doc: WorkspaceDocument; className?: string }) {
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const runExport = async (format: "docx" | "pptx" | "pdf") => {
    setBusy(format);
    setOpen(false);
    try {
      if (doc.type === "lesson_plan") {
        if (format === "docx") await exportLessonPlanDocx(doc);
        else if (format === "pdf") await exportLessonPlanPdf(doc);
      } else if (doc.type === "presentation") {
        if (format === "pptx") await exportPresentationPptx(doc);
        else if (format === "pdf") await exportPresentationPdf(doc);
      } else if (doc.type === "demo_script") {
        if (format === "docx") await exportDemoScriptDocx(doc);
        else if (format === "pdf") await exportDemoScriptPdf(doc);
      }
      notify(`Downloaded ${format.toUpperCase()} file.`);
    } catch (err) {
      console.error(err);
      notify(`Could not export ${format.toUpperCase()}. Please try again.`, "warning");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={Boolean(busy)}
        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover transition disabled:opacity-55 cursor-pointer"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        <span>{busy ? "Exporting..." : "Export"}</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-80" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="animate-fade-in absolute right-0 mt-1.5 w-52 rounded-lg border border-border bg-surface p-1.5 shadow-sm z-40"
          >
            {doc.type !== "presentation" && (
              <button
                role="menuitem"
                type="button"
                onClick={() => runExport("docx")}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                <FileText className="w-4 h-4 text-primary" />
                <span>Word (.DOCX)</span>
              </button>
            )}
            {doc.type === "presentation" && (
              <button
                role="menuitem"
                type="button"
                onClick={() => runExport("pptx")}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                <Presentation className="w-4 h-4 text-primary" />
                <span>PowerPoint (.PPTX)</span>
              </button>
            )}
            <button
              role="menuitem"
              type="button"
              onClick={() => runExport("pdf")}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-accent" />
              <span>PDF (.PDF)</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
