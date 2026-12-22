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
    notify("Workspace settings saved locally!", "success");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border-2 border-[#EFE6DA] bg-turio-dots p-5 sm:p-6 shadow-cozy">
        <div className="flex items-center gap-4">
          <TurioMascot
            mood={isEffectivelyOffline ? "offline" : "happy"}
            size={72}
            animate={!isEffectivelyOffline}
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2522]">
              Sync Center & Settings
            </h1>
            <p className="text-xs sm:text-sm font-medium text-[#6D625A]">
              All your lesson plans, slides, and demos live safely in IndexedDB on this device.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => runSyncNow(true)}
          disabled={isSyncing}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2F7D6D] px-5 py-3 text-sm font-bold text-white shadow-pill hover:bg-[#236154] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
          <span>{isSyncing ? "Syncing..." : "Sync Now"}</span>
        </button>
      </div>

      {/* Connection & Offline Simulation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#8C7E73]">
            {isEffectivelyOffline ? <WifiOff className="w-4 h-4 text-[#C96A2E]" /> : <Wifi className="w-4 h-4 text-[#2F7D6D]" />}
            <span>Connection</span>
          </div>
          <div className="font-display text-xl font-bold text-[#2A2522]">
            {isEffectivelyOffline ? "Offline Mode" : "Online"}
          </div>
          <p className="text-xs font-medium text-[#6D625A]">
            Browser network: {isBrowserOnline ? "Connected" : "No internet"}
          </p>
        </div>

        <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#8C7E73]">
            <Database className="w-4 h-4 text-[#6355C7]" />
            <span>Cached Offline</span>
          </div>
          <div className="font-display text-xl font-bold text-[#2A2522]">
            {documents.length} documents
          </div>
          <p className="text-xs font-medium text-[#6D625A]">
            Readable, editable & exportable offline
          </p>
        </div>

        <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#8C7E73]">
            <CloudUpload className="w-4 h-4 text-[#D15B47]" />
            <span>Sync Queue</span>
          </div>
          <div className="font-display text-xl font-bold text-[#2A2522]">
            {syncQueue.length} pending
          </div>
          <p className="text-xs font-medium text-[#6D625A]">
            {syncQueue.length === 0 ? "All edits verified!" : "Ready to push on reconnect"}
          </p>
        </div>
      </div>

      {/* Simulated Offline Toggle for Thesis Demo */}
      <div className="rounded-3xl border-2 border-[#F5DF9E] bg-[#FFF6DF] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-display text-base font-bold text-[#7D5708]">
            Simulate Offline Mode (Demo & Testing Switch)
          </div>
          <p className="text-xs font-medium text-[#8A671A]">
            Test creating/editing plans, generating offline templates, and queueing sync without turning off your Wi-Fi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => updateSettings({ simulatedOffline: !settings.simulatedOffline })}
          className={cn(
            "shrink-0 rounded-full px-5 py-2.5 text-xs font-extrabold transition shadow-xs cursor-pointer",
            settings.simulatedOffline
              ? "bg-[#C96A2E] text-white"
              : "bg-white text-[#7D5708] border border-[#F4B942]"
          )}
        >
          {settings.simulatedOffline ? "Simulated Offline: ON" : "Simulated Offline: OFF"}
        </button>
      </div>

      {/* Pending Queue Preview */}
      {syncQueue.length > 0 && (
        <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#2A2522]">
            Pending Offline Queue
          </h2>
          <div className="space-y-2">
            {syncQueue.map((q) => {
              const doc = documents.find((d) => d.id === q.docId);
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFBF5] border border-[#EFE6DA] px-4 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-extrabold text-[#2A2522]">
                      {doc?.title ?? q.docId}
                    </span>
                    <span className="ml-2 rounded-full bg-[#FFECE8] px-2 py-0.5 text-[10px] font-bold text-[#B94C38]">
                      {q.action}
                    </span>
                  </div>
                  <span className="text-[#8C7E73] font-bold">
                    {formatRelativeDate(q.queuedAt)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Profile + AI + Supabase Settings */}
      <form
        onSubmit={savePrefs}
        className="rounded-3xl border border-[#EFE6DA] bg-white p-5 sm:p-6 shadow-cozy space-y-5"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#2F7D6D]" />
          <h2 className="font-display text-xl font-bold text-[#2A2522]">
            Profile, AI & Cloud Sync
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Your Nickname
            </label>
            <input
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#6D625A]">
              Program / School
            </label>
            <input
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full rounded-2xl border border-[#EFE6DA] bg-[#FFFBF5] px-4 py-2.5 text-sm font-semibold"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#EFEFFD]/60 border border-[#D6D2FA] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#4539A5]">
              Google Gemini API Key (Optional)
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#4539A5]">
              <CheckCircle2 className="w-3 h-3" />
              {health.geminiConfigured ? "Configured on server" : "Smart Offline Engine active"}
            </span>
          </div>
          <input
            type="password"
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="AIza... (optional — stored only in this browser, or set GEMINI_API_KEY in .env)"
            className="w-full rounded-xl border border-[#D6D2FA] bg-white px-3.5 py-2 text-xs font-semibold"
          />
        </div>

        <div className="rounded-2xl bg-[#E7F4F0]/55 border border-[#C7E5DC] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#1F5E50]">
              Supabase Cloud Sync (Optional)
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#1F5E50]">
              {health.supabaseConfigured || (supaUrl && supaAnon) ? "Keys provided" : "Local-first mode"}
            </span>
          </div>
          <p className="text-[11px] font-medium text-[#356C5F]">
            Run <code className="bg-white/80 px-1 rounded">supabase/schema.sql</code> in your Supabase project, then paste your URL & anon key below (or in <code className="bg-white/80 px-1 rounded">.env.local</code>) for cross-device sync.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              value={supaUrl}
              onChange={(e) => setSupaUrl(e.target.value)}
              placeholder="https://xyz.supabase.co"
              className="rounded-xl border border-[#C7E5DC] bg-white px-3 py-2 text-xs font-semibold"
            />
            <input
              type="password"
              value={supaAnon}
              onChange={(e) => setSupaAnon(e.target.value)}
              placeholder="Supabase anon key"
              className="rounded-xl border border-[#C7E5DC] bg-white px-3 py-2 text-xs font-semibold"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-2xl bg-[#2F7D6D] px-6 py-3 text-sm font-bold text-white shadow-pill hover:bg-[#236154] cursor-pointer"
        >
          Save Settings
        </button>
      </form>

      {/* Future Mobile / Apple Roadmap Card */}
      <div className="rounded-3xl border border-[#EFE6DA] bg-white p-5 shadow-cozy flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF6DF] text-[#C96A2E]">
          <Smartphone className="w-6 h-6" />
        </span>
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-[#2A2522]">
            Web-First Today → Android & Apple Next
          </h3>
          <p className="text-xs font-medium text-[#6D625A] leading-relaxed">
            YourFriendlyTurio already works as an installable Progressive Web App (PWA) on Android Chrome and iOS Safari (&ldquo;Add to Home Screen&rdquo;). Its shared TypeScript data models (<code className="bg-[#F7F0E6] px-1 rounded">src/lib/types.ts</code>), API routes, and Supabase schema are structured so a future React Native / Expo app for Google Play and the Apple App Store plugs straight in.
          </p>
        </div>
      </div>
    </div>
  );
}
