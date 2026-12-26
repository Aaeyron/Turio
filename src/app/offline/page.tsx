"use client";

import React, { useState } from "react";
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Database,
  KeyRound,
  Smartphone,
  CheckCircle2,
  CloudUpload,
} from "lucide-react";
import { TurioMascot } from "@/components/TurioMascot";
import { Badge, Button, Card, FieldLabel, ThemeToggle, fieldBaseClass } from "@/components/ui";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ToastProvider";
import { cn, formatRelativeDate } from "@/lib/utils";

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
    notify("Workspace settings saved locally.", "success");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[28px] border border-outline-variant/80 bg-turio-hero p-5 sm:p-6 shadow-card">
        <div className="flex items-center gap-4">
          <TurioMascot mood={isEffectivelyOffline ? "offline" : "happy"} size={68} animate={!isEffectivelyOffline} />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
              Sync & settings
            </h1>
            <p className="text-sm text-on-surface-variant">
              Drafts live safely in IndexedDB on this device.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button onClick={() => runSyncNow(true)} disabled={isSyncing}>
            <RefreshCw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
            <span>{isSyncing ? "Syncing..." : "Sync now"}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-on-surface-variant">
            {isEffectivelyOffline ? <WifiOff className="w-4 h-4 text-secondary" /> : <Wifi className="w-4 h-4 text-primary" />}
            <span>Connection</span>
          </div>
          <div className="font-display text-xl font-bold text-on-surface">
            {isEffectivelyOffline ? "Offline mode" : "Online"}
          </div>
          <p className="text-xs text-on-surface-variant">
            Network: {isBrowserOnline ? "Connected" : "No internet"}
          </p>
        </Card>

        <Card className="p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-on-surface-variant">
            <Database className="w-4 h-4 text-tertiary" />
            <span>Cached offline</span>
          </div>
          <div className="font-display text-xl font-bold text-on-surface">
            {documents.length} items
          </div>
          <p className="text-xs text-on-surface-variant">
            Readable, editable & exportable offline
          </p>
        </Card>

        <Card className="p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-on-surface-variant">
            <CloudUpload className="w-4 h-4 text-coral" />
            <span>Sync queue</span>
          </div>
          <div className="font-display text-xl font-bold text-on-surface">
            {syncQueue.length} pending
          </div>
          <p className="text-xs text-on-surface-variant">
            {syncQueue.length === 0 ? "All edits verified." : "Queued to push when online"}
          </p>
        </Card>
      </div>

      <Card tone="secondary" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-display text-base font-bold">
            Simulate offline mode
          </div>
          <p className="text-xs opacity-90 max-w-[60ch]">
            Test creating drafts, offline templates, and sync queueing during demos without turning off Wi-Fi.
          </p>
        </div>
        <Button
          variant={settings.simulatedOffline ? "danger" : "outline"}
          onClick={() => updateSettings({ simulatedOffline: !settings.simulatedOffline })}
          className="shrink-0"
        >
          {settings.simulatedOffline ? "Simulated offline: ON" : "Simulated offline: OFF"}
        </Button>
      </Card>

      {syncQueue.length > 0 && (
        <Card className="p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-on-surface">
            Pending offline queue
          </h2>
          <div className="space-y-2">
            {syncQueue.map((q) => {
              const doc = documents.find((d) => d.id === q.docId);
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-surface-container-low px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-on-surface truncate">
                      {doc?.title ?? q.docId}
                    </span>
                    <Badge tone="coral">{q.action}</Badge>
                  </div>
                  <span className="text-on-surface-variant font-semibold shrink-0">
                    {formatRelativeDate(q.queuedAt)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Card className="p-5 sm:p-6">
        <form onSubmit={savePrefs} className="space-y-5">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-primary" />
            <h2 className="font-display text-xl font-bold text-on-surface">
              Profile, AI & cloud sync
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="pref-name">Your nickname</FieldLabel>
              <input id="pref-name" value={studentName} onChange={(e) => setStudentName(e.target.value)} className={fieldBaseClass} />
            </div>
            <div>
              <FieldLabel htmlFor="pref-school">Program or school</FieldLabel>
              <input id="pref-school" value={school} onChange={(e) => setSchool(e.target.value)} className={fieldBaseClass} />
            </div>
          </div>

          <Card tone="tertiary" className="p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="pref-gemini" className="text-xs font-bold">
                Google Gemini API key (optional)
              </label>
              <Badge tone="neutral">
                <CheckCircle2 className="w-3 h-3" />
                <span>{health.geminiConfigured ? "Server key active" : "Smart offline engine"}</span>
              </Badge>
            </div>
            <input
              id="pref-gemini"
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIza... (stored only in this browser, or set GEMINI_API_KEY in .env.local)"
              className={cn(fieldBaseClass, "bg-surface-container-lowest")}
            />
          </Card>

          <Card tone="primary" className="p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold">Supabase cloud sync (optional)</span>
              <Badge tone="neutral">
                {health.supabaseConfigured || (supaUrl && supaAnon) ? "Keys provided" : "Local-first mode"}
              </Badge>
            </div>
            <p className="text-xs opacity-90">
              Run <code className="bg-surface/60 px-1.5 py-0.5 rounded">supabase/schema.sql</code> in Supabase, then paste your URL and anon key below.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label htmlFor="pref-supa-url" className="sr-only">Supabase URL</label>
              <input
                id="pref-supa-url"
                value={supaUrl}
                onChange={(e) => setSupaUrl(e.target.value)}
                placeholder="https://xyz.supabase.co"
                className={cn(fieldBaseClass, "bg-surface-container-lowest")}
              />
              <label htmlFor="pref-supa-anon" className="sr-only">Supabase anon key</label>
              <input
                id="pref-supa-anon"
                type="password"
                value={supaAnon}
                onChange={(e) => setSupaAnon(e.target.value)}
                placeholder="Supabase anon key"
                className={cn(fieldBaseClass, "bg-surface-container-lowest")}
              />
            </div>
          </Card>

          <Button type="submit" size="lg">Save settings</Button>
        </form>
      </Card>

      <Card className="p-5 flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-container">
          <Smartphone className="w-6 h-6" />
        </span>
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-on-surface">
            Web-first today → Android & Apple next
          </h3>
          <p className="text-xs text-on-surface-variant leading-relaxed max-w-[68ch]">
            Installable as a PWA on Android Chrome and iOS Safari today. Shared TypeScript models,
            API routes, and the Supabase schema make future React Native / Expo apps plug in cleanly.
          </p>
        </div>
      </Card>
    </div>
  );
}
