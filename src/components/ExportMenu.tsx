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
} from "@/lib/exporters";
import type { WorkspaceDocument } from "@/lib/types";
import { useToast } from "./ToastProvider";
import { cn } from "@/lib/utils";

interface ExportMenuProps {
  doc: WorkspaceDocument;
  className?: string;
}

export function ExportMenu({ doc, className }: ExportMenuProps) {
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
      notify(`Downloaded ${format.toUpperCase()} file — works offline too.`, "success");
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
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4.5 py-2.5 text-sm font-bold text-on-primary shadow-pill transition hover:bg-primary-hover active:scale-[0.98] disabled:opacity-55 cursor-pointer"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        <span>{busy ? "Exporting..." : "Export"}</span>
        <ChevronDown className="w-4 h-4 opacity-80" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="animate-turio-pop turio-glass absolute right-0 mt-2 w-60 rounded-2xl border p-2 shadow-float z-40"
          >
            <p className="px-3 py-1.5 text-[11px] font-bold text-on-surface-variant">
              Offline-ready download
            </p>
            {doc.type !== "presentation" && (
              <button
                role="menuitem"
                type="button"
                onClick={() => runExport("docx")}
                className="flex w-full min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-bold text-on-surface transition hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <div>Word (.DOCX)</div>
                  <div className="text-[11px] font-medium opacity-75">Editable document</div>
                </div>
              </button>
            )}
            {doc.type === "presentation" && (
              <button
                role="menuitem"
                type="button"
                onClick={() => runExport("pptx")}
                className="flex w-full min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-bold text-on-surface transition hover:bg-tertiary-container hover:text-on-tertiary-container cursor-pointer"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tertiary-container text-on-tertiary-container">
                  <Presentation className="w-4 h-4" />
                </span>
                <div>
                  <div>PowerPoint (.PPTX)</div>
                  <div className="text-[11px] font-medium opacity-75">Editable slides + notes</div>
                </div>
              </button>
            )}
            <button
              role="menuitem"
              type="button"
              onClick={() => runExport("pdf")}
              className="flex w-full min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-bold text-on-surface transition hover:bg-coral-container hover:text-on-coral-container cursor-pointer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral-container text-on-coral-container">
                <FileDown className="w-4 h-4" />
              </span>
              <div>
                <div>PDF document (.PDF)</div>
                <div className="text-[11px] font-medium opacity-75">Print & phone friendly</div>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
