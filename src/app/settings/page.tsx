"use client";

import React, { useState } from "react";
import { Badge, Button, FieldLabel, PageHeader, SurfacePanel, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/providers/ToastProvider";

export default function SettingsPage() {
  const {
    documents,
    settings,
    health,
    isBrowserOnline,
    isDatabaseConfigured,
    updateSettings,
  } = useWorkspace();
  const { notify } = useToast();

  const [studentName, setStudentName] = useState(settings.studentName);
  const [school, setSchool] = useState(settings.schoolOrProgram);
  const [geminiKey, setGeminiKey] = useState(settings.aiApiKeyOverride);

  const savePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      studentName: studentName.trim() || "Future Educator",
      schoolOrProgram: school.trim() || "BSED / BEED",
      aiApiKeyOverride: geminiKey.trim(),
    });
    notify("Settings saved.");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, AI assistant key, and backend database status."
      />

      {/* Online Status Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SurfacePanel className="space-y-1 p-5">
          <div className="text-xs font-medium text-ink-muted">Connection mode</div>
          <div className="text-xl font-bold text-ink">
            {isBrowserOnline ? "Online" : "No internet"}
          </div>
          <div className="text-xs text-ink-muted">Online-only workspace</div>
        </SurfacePanel>
        <SurfacePanel className="space-y-1 p-5">
          <div className="text-xs font-medium text-ink-muted">Workspace items</div>
          <div className="text-xl font-bold text-ink tabular-nums">{documents.length}</div>
          <div className="text-xs text-ink-muted">Plans, slides & scripts</div>
        </SurfacePanel>
        <SurfacePanel className="space-y-1 p-5">
          <div className="text-xs font-medium text-ink-muted">Database</div>
          <div className="text-xl font-bold text-ink">
            {isDatabaseConfigured ? "Configured" : "Frontend mode"}
          </div>
          <div className="text-xs text-ink-muted">Direct PostgreSQL backend</div>
        </SurfacePanel>
      </div>

      {/* Profile, AI & Backend */}
      <SurfacePanel>
        <form onSubmit={savePrefs} className="space-y-6">
          <h2 className="text-base font-semibold text-ink">Profile & integrations</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="pref-name">Your name</FieldLabel>
              <input id="pref-name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className={fieldBaseClass} />
            </div>
            <div>
              <FieldLabel htmlFor="pref-school">Program or school</FieldLabel>
              <input id="pref-school" value={school} onChange={(e) => setSchool(e.target.value)} className={fieldBaseClass} />
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="pref-gemini" className="text-xs font-medium text-ink">Google Gemini API key (optional)</label>
              <Badge tone={health.geminiConfigured ? "primary" : "neutral"}>
                {health.geminiConfigured ? "Server key active" : "Server template engine"}
              </Badge>
            </div>
            <input id="pref-gemini" type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="AIza... (used for live Gemini generation)" className={fieldBaseClass} />
          </div>

          <div className="pt-4 border-t border-border space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink">PostgreSQL backend</span>
              <Badge tone={isDatabaseConfigured ? "primary" : "neutral"}>
                {isDatabaseConfigured ? "DATABASE_URL detected" : "Planned (backend phase)"}
              </Badge>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Credentials stay strictly on the server via{" "}
              <code className="text-ink bg-surface-muted px-1 py-0.5 rounded">DATABASE_URL</code> and{" "}
              <code className="text-ink bg-surface-muted px-1 py-0.5 rounded">db/schema.sql</code> — never entered in the browser.
            </p>
          </div>

          <Button type="submit">Save settings</Button>
        </form>
      </SurfacePanel>
    </div>
  );
}
