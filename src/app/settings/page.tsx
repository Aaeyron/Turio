"use client";

import React, { useState } from "react";
import { Badge, Button, FieldLabel, PageHeader, SurfacePanel, ThemeToggle, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";

export default function SettingsPage() {
  const {
    documents,
    settings,
    health,
    isBrowserOnline,
    isCloudConfigured,
    updateSettings,
  } = useWorkspace();
  const { notify } = useToast();

  const [studentName, setStudentName] = useState(settings.studentName);
  const [school, setSchool] = useState(settings.schoolOrProgram);
  const [geminiKey, setGeminiKey] = useState(settings.aiApiKeyOverride);
  const [supaUrl, setSupaUrl] = useState(settings.supabaseUrl);
  const [supaAnon, setSupaAnon] = useState(settings.supabaseAnonKey);

  const savePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      studentName: studentName.trim() || "Future Educator",
      schoolOrProgram: school.trim() || "BSED / BEED",
      aiApiKeyOverride: geminiKey.trim(),
      supabaseUrl: supaUrl.trim(),
      supabaseAnonKey: supaAnon.trim(),
    });
    notify("Settings saved.");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, appearance, AI assistant key, and Supabase cloud connection."
        action={<ThemeToggle />}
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
          <div className="text-xs font-medium text-ink-muted">Cloud database</div>
          <div className="text-xl font-bold text-ink">
            {isCloudConfigured ? "Connected" : "Not set"}
          </div>
          <div className="text-xs text-ink-muted">Supabase integration</div>
        </SurfacePanel>
      </div>

      {/* Profile, AI & Cloud */}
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

          <div className="pt-4 border-t border-border space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink">Supabase cloud database (optional)</span>
              <Badge tone={isCloudConfigured ? "primary" : "neutral"}>
                {isCloudConfigured ? "Configured" : "Set credentials to enable"}
              </Badge>
            </div>
            <p className="text-xs text-ink-muted">
              Run <code className="text-ink bg-surface-muted px-1 py-0.5 rounded">supabase/schema.sql</code> in Supabase, then enter your URL and anon key.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label htmlFor="supa-url" className="sr-only">Supabase URL</label>
              <input id="supa-url" value={supaUrl} onChange={(e) => setSupaUrl(e.target.value)} placeholder="https://xyz.supabase.co" className={fieldBaseClass} />
              <label htmlFor="supa-anon" className="sr-only">Supabase anon key</label>
              <input id="supa-anon" type="password" value={supaAnon} onChange={(e) => setSupaAnon(e.target.value)} placeholder="Supabase anon key" className={fieldBaseClass} />
            </div>
          </div>

          <Button type="submit">Save settings</Button>
        </form>
      </SurfacePanel>
    </div>
  );
}
