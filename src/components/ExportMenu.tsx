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
      notify(`Downloaded ${format.toUpperCase()} file! Works offline too 🎉`, "success");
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
        className="inline-flex items-center gap-2 rounded-2xl bg-[#2F7D6D] px-4 py-2.5 text-sm font-bold text-white shadow-pill transition hover:bg-[#236154] active:translate-y-0.5 disabled:opacity-60 cursor-pointer"
      >
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span>{busy ? `Exporting...` : "Export"}</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-80" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="animate-turio-pop absolute right-0 mt-2 w-56 rounded-2xl border border-[#EFE6DA] bg-white p-2 shadow-cozy-lg z-40">
            <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8C7E73]">
              Download offline-ready
            </p>
            {doc.type !== "presentation" && (
              <button
                type="button"
                onClick={() => runExport("docx")}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#2A2522] transition hover:bg-[#E7F4F0] cursor-pointer"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E7F4F0] text-[#2F7D6D]">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <div>Word (.DOCX)</div>
                  <div className="text-[11px] font-medium text-[#6D625A]">Editable document</div>
                </div>
              </button>
            )}
            {doc.type === "presentation" && (
              <button
                type="button"
                onClick={() => runExport("pptx")}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#2A2522] transition hover:bg-[#EFEFFD] cursor-pointer"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFEFFD] text-[#6355C7]">
                  <Presentation className="w-4 h-4" />
                </span>
                <div>
                  <div>PowerPoint (.PPTX)</div>
                  <div className="text-[11px] font-medium text-[#6D625A]">Editable slides + notes</div>
                </div>
              </button>
            )}
            <button
              type="button"
              onClick={() => runExport("pdf")}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#2A2522] transition hover:bg-[#FFECE8] cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFECE8] text-[#D15B47]">
                <FileDown className="w-4 h-4" />
              </span>
              <div>
                <div>PDF Document (.PDF)</div>
                <div className="text-[11px] font-medium text-[#6D625A]">Print & phone friendly</div>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
