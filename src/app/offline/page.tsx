"use client";

import React, { useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { Badge, Button, FieldLabel, PageHeader, ProgressBar, SurfacePanel, ThemeToggle, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { cn, formatRelativeDate, triggerBlobDownload } from "@/lib/utils";

export default function OfflineSyncPage() {
  const {
    documents,
    syncQueue,
    settings,
    health,
    isBrowserOnline,
    isEffectivelyOffline,
    isSyncing,
    updateSettings,
    runSyncNow,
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
    notify("Settings saved locally.");
  };

  return (
    <div className="max-w-3xl space-y-10">
      <PageHeader
        title="Sync & settings"
        subtitle="Manage offline storage, appearance, AI provider, and optional cloud sync."
        action={
          <>
            <ThemeToggle />
            <Button onClick={() => runSyncNow(true)} disabled={isSyncing}>
              <RefreshCw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
              <span>{isSyncing ? "Syncing..." : "Sync now"}</span>
            </Button>
          </>
        }
      />

      {/* Simple 3-Column Metrics */}
      <div className="grid grid-cols-3 gap-6 pb-8 border-b border-border">
        <div>
          <div className="text-xs text-ink-muted">Connection</div>
          <div className="text-lg font-semibold text-ink mt-0.5">
            {isEffectivelyOffline ? "Offline" : "Online"}
          </div>
          <div className="text-xs text-ink-muted">{isBrowserOnline ? "Connected" : "No signal"}</div>
        </div>
        <div>
          <div className="text-xs text-ink-muted">Saved locally</div>
          <div className="text-lg font-semibold text-ink mt-0.5">{documents.length}</div>
          <div className="text-xs text-ink-muted">IndexedDB items</div>
        </div>
        <div>
          <div className="text-xs text-ink-muted">Pending sync</div>
          <div className="text-lg font-semibold text-ink mt-0.5">{syncQueue.length}</div>
          <div className="text-xs text-ink-muted">Queued edits</div>
        </div>
      </div>

      {/* Offline Simulation Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-border">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-ink">Simulate offline mode</div>
          <p className="text-xs text-ink-muted">
            Test offline editing and sync queueing during demos without turning off Wi-Fi.
          </p>
        </div>
        <Button
          variant={settings.simulatedOffline ? "danger" : "secondary"}
          size="sm"
          onClick={() => updateSettings({ simulatedOffline: !settings.simulatedOffline })}
        >
          {settings.simulatedOffline ? "Turn off simulation" : "Simulate offline"}
        </Button>
      </div>

      {syncQueue.length > 0 && (
        <section className="space-y-3 pb-8 border-b border-border">
          <h2 className="text-base font-semibold text-ink">Pending queue</h2>
          <div className="divide-y divide-border">
            {syncQueue.map((q) => {
              const doc = documents.find((d) => d.id === q.docId);
              return (
                <div key={q.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-ink truncate">{doc?.title ?? q.docId}</span>
                    <Badge tone="accent">{q.action}</Badge>
                  </div>
                  <span className="text-xs text-ink-muted shrink-0">{formatRelativeDate(q.queuedAt)}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Profile, AI & Supabase Form */}
      <form onSubmit={savePrefs} className="space-y-6">
        <h2 className="text-base font-semibold text-ink">Profile & integrations</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="pref-name">Your name</FieldLabel>
            <input id="pref-name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className={fieldBaseClass} />
          </div>
          <div>
            <FieldLabel htmlFor="pref-school">Program / school</FieldLabel>
            <input id="pref-school" value={school} onChange={(e) => setSchool(e.target.value)} className={fieldBaseClass} />
          </div>
        </div>

        <div className="pt-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="pref-gemini" className="text-xs font-medium text-ink">Google Gemini API key (optional)</label>
            <Badge tone={health.geminiConfigured ? "primary" : "neutral"}>
              {health.geminiConfigured ? "Server key active" : "Offline template engine"}
            </Badge>
          </div>
          <input id="pref-gemini" type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="AIza... (stored locally in this browser)" className={fieldBaseClass} />
        </div>

        <div className="pt-4 border-t border-border space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink">Supabase cloud sync (optional)</span>
            <Badge tone="neutral">
              {health.supabaseConfigured || (supaUrl && supaAnon) ? "Configured" : "Local-first"}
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

      {/* LMS Interoperability Standards (xAPI / SCORM / LTI) */}
      <SurfacePanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">
              LMS interoperability standards
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Built to scale across school and university learning management systems.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              const statements = documents.map((doc) => ({
                actor: { name: settings.studentName, objectType: "Agent" },
                verb: {
                  id: "http://adlnet.gov/expapi/verbs/authored",
                  display: { "en-US": "authored" },
                },
                object: {
                  id: `urn:yourfriendlyturio:${doc.type}:${doc.id}`,
                  definition: {
                    name: { "en-US": doc.title },
                    type: `https://yourfriendlyturio.app/types/${doc.type}`,
                  },
                },
                timestamp: doc.updatedAt,
              }));
              triggerBlobDownload(
                new Blob([JSON.stringify({ version: "1.0.3", statements }, null, 2)], {
                  type: "application/json",
                }),
                "turio-xapi-statements.json"
              );
              notify(`Exported ${statements.length} xAPI learning statement(s).`);
            }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export xAPI JSON</span>
          </Button>
        </div>

        <div className="space-y-3 pt-2 border-t border-border">
          {[
            { name: "xAPI (Experience API)", pct: 75, status: "Export ready", note: "Download xAPI 1.0.3 statement JSON for authored plans, slides & demo scripts." },
            { name: "SCORM 1.2 / 2004", pct: 30, status: "Roadmap", note: "Planned export packaging for DepEd / Moodle / Canvas module uploads." },
            { name: "LTI 1.3 Advantage", pct: 25, status: "Roadmap", note: "Planned single sign-on & grade passback hook for university LMS platforms." },
          ].map((std) => (
            <div key={std.name} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">{std.name}</span>
                <Badge tone={std.pct >= 75 ? "primary" : "neutral"}>{std.status}</Badge>
              </div>
              <ProgressBar value={std.pct} max={100} label={std.name} tone={std.pct >= 75 ? "primary" : "accent"} />
              <p className="text-[11px] text-ink-muted">{std.note}</p>
            </div>
          ))}
        </div>
      </SurfacePanel>
    </div>
  );
}
