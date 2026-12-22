"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_SETTINGS,
  clearSyncQueueItem,
  enqueueSyncAction,
  initializeAndLoadAll,
  putDocument,
  putEvaluation,
  putFolder,
  putSettings,
  removeDocument,
  removeFolder,
  resetDemoData,
  updateSyncQueueItem,
} from "@/lib/db";
import { getSupabaseConfig, syncQueueWithSupabase } from "@/lib/supabase";
import type {
  EvaluationResponse,
  SyncQueueItem,
  WorkspaceDocument,
  WorkspaceFolder,
  WorkspaceSettings,
} from "@/lib/types";
import { createId } from "@/lib/utils";
import { useToast } from "@/components/ToastProvider";

interface WorkspaceContextValue {
  ready: boolean;
  documents: WorkspaceDocument[];
  folders: WorkspaceFolder[];
  syncQueue: SyncQueueItem[];
  settings: WorkspaceSettings;
  evaluations: EvaluationResponse[];
  isBrowserOnline: boolean;
  isEffectivelyOffline: boolean;
  isSyncing: boolean;
  health: { geminiConfigured: boolean; supabaseConfigured: boolean };
  getDocumentById: (id: string) => WorkspaceDocument | undefined;
  saveDocument: (doc: WorkspaceDocument, silent?: boolean) => Promise<void>;
  deleteDocumentById: (id: string) => Promise<void>;
  duplicateDocument: (id: string) => Promise<WorkspaceDocument | undefined>;
  toggleFavorite: (id: string) => Promise<void>;
  createFolder: (name: string, emoji: string, color: string) => Promise<WorkspaceFolder>;
  deleteFolderById: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<WorkspaceSettings>) => Promise<void>;
  runSyncNow: (manual?: boolean) => Promise<void>;
  saveEvaluation: (evalItem: EvaluationResponse) => Promise<void>;
  restoreSeedData: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { notify } = useToast();
  const [ready, setReady] = useState(false);
  const [documents, setDocuments] = useState<WorkspaceDocument[]>([]);
  const [folders, setFolders] = useState<WorkspaceFolder[]>([]);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [settings, setSettings] = useState<WorkspaceSettings>(DEFAULT_SETTINGS);
  const [evaluations, setEvaluations] = useState<EvaluationResponse[]>([]);
  const [isBrowserOnline, setIsBrowserOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [health, setHealth] = useState({
    geminiConfigured: false,
    supabaseConfigured: false,
  });

  // Load IndexedDB on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await initializeAndLoadAll();
        if (!active) return;
        setDocuments(data.documents);
        setFolders(data.folders);
        setSyncQueue(data.syncQueue);
        setSettings(data.settings);
        setEvaluations(data.evaluations);
      } catch (err) {
        console.error("Failed to initialize IndexedDB:", err);
      } finally {
        if (active) setReady(true);
      }
    })();

    // Check server health for AI / Supabase flags
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json && active) {
          setHealth({
            geminiConfigured: Boolean(json.geminiConfigured),
            supabaseConfigured: Boolean(json.supabaseConfigured),
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Browser online/offline listeners + SW registration
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsBrowserOnline(navigator.onLine);

    const onOnline = () => setIsBrowserOnline(true);
    const onOffline = () => setIsBrowserOnline(false);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const isEffectivelyOffline = !isBrowserOnline || settings.simulatedOffline;

  const getDocumentById = useCallback(
    (id: string) => documents.find((d) => d.id === id),
    [documents]
  );

  const saveDocument = useCallback(
    async (doc: WorkspaceDocument, silent = false) => {
      const now = new Date().toISOString();
      const updated: WorkspaceDocument = {
        ...doc,
        updatedAt: now,
        version: (doc.version || 0) + 1,
        syncStatus: isEffectivelyOffline ? "pending" : doc.syncStatus === "synced" ? "pending" : "pending",
      };

      await putDocument(updated);
      const qItem = await enqueueSyncAction(updated.id, "upsert");

      setDocuments((prev) => {
        const filtered = prev.filter((d) => d.id !== updated.id);
        return [updated, ...filtered];
      });
      setSyncQueue((prev) => [...prev.filter((q) => q.docId !== updated.id), qItem]);

      if (!silent) {
        notify(
          isEffectivelyOffline
            ? "Saved safely offline! Queued to sync later."
            : "Saved to your workspace!",
          isEffectivelyOffline ? "warning" : "success"
        );
      }
    },
    [isEffectivelyOffline, notify]
  );

  const deleteDocumentById = useCallback(
    async (id: string) => {
      await removeDocument(id);
      const qItem = await enqueueSyncAction(id, "delete");
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      setSyncQueue((prev) => [...prev.filter((q) => q.docId !== id), qItem]);
      notify("Moved out of your workspace.", "info");
    },
    [notify]
  );

  const duplicateDocument = useCallback(
    async (id: string) => {
      const original = documents.find((d) => d.id === id);
      if (!original) return undefined;
      const now = new Date().toISOString();
      const clone: WorkspaceDocument = {
        ...structuredClone(original),
        id: createId(original.type === "lesson_plan" ? "plan" : original.type === "presentation" ? "slides" : "demo"),
        title: `${original.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        version: 1,
      };
      await saveDocument(clone, true);
      notify("Duplicated! Ready to customize.", "sparkle");
      return clone;
    },
    [documents, notify, saveDocument]
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      const doc = documents.find((d) => d.id === id);
      if (!doc) return;
      await saveDocument({ ...doc, favorite: !doc.favorite }, true);
    },
    [documents, saveDocument]
  );

  const createFolder = useCallback(
    async (name: string, emoji: string, color: string) => {
      const folder: WorkspaceFolder = {
        id: createId("folder"),
        name: name.trim() || "New Folder",
        emoji: emoji || "📁",
        color: color || "#2F7D6D",
        createdAt: new Date().toISOString(),
      };
      await putFolder(folder);
      setFolders((prev) => [...prev, folder]);
      notify(`Folder "${folder.name}" created!`, "success");
      return folder;
    },
    [notify]
  );

  const deleteFolderById = useCallback(
    async (id: string) => {
      if (id === "folder_default") return;
      await removeFolder(id);
      setFolders((prev) => prev.filter((f) => f.id !== id));
      notify("Folder removed.", "info");
    },
    [notify]
  );

  const updateSettings = useCallback(
    async (patch: Partial<WorkspaceSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await putSettings(next);
    },
    [settings]
  );

  const runSyncNow = useCallback(
    async (manual = true) => {
      if (isEffectivelyOffline) {
        if (manual) {
          notify("You're offline right now — drafts stay safely on this device!", "warning");
        }
        return;
      }
      if (syncQueue.length === 0) {
        if (manual) notify("Everything is already up to date ✨", "success");
        return;
      }

      setIsSyncing(true);
      try {
        const result = await syncQueueWithSupabase(
          syncQueue,
          documents,
          settings.supabaseUrl,
          settings.supabaseAnonKey
        );

        const now = new Date().toISOString();
        const syncedSet = new Set(result.syncedDocIds);

        for (const q of syncQueue) {
          if (syncedSet.has(q.docId)) {
            await clearSyncQueueItem(q.id);
          } else {
            const failInfo = result.failed.find((f) => f.id === q.id);
            if (failInfo) {
              await updateSyncQueueItem({
                ...q,
                attempts: q.attempts + 1,
                lastError: failInfo.error,
              });
            }
          }
        }

        const updatedDocs: WorkspaceDocument[] = [];
        for (const d of documents) {
          if (syncedSet.has(d.id)) {
            const syncedDoc: WorkspaceDocument = {
              ...d,
              syncStatus: result.mode === "supabase" ? "synced" : "local-only",
              lastSyncedAt: now,
            };
            await putDocument(syncedDoc);
            updatedDocs.push(syncedDoc);
          } else {
            updatedDocs.push(d);
          }
        }

        setDocuments(updatedDocs);
        setSyncQueue((prev) =>
          prev
            .filter((q) => !syncedSet.has(q.docId))
            .map((q) => {
              const failInfo = result.failed.find((f) => f.id === q.id);
              return failInfo ? { ...q, attempts: q.attempts + 1, lastError: failInfo.error } : q;
            })
        );

        if (result.failed.length > 0) {
          notify(result.failed[0].error, "warning");
        } else if (result.mode === "supabase") {
          notify(`Synced ${syncedSet.size} item(s) to Supabase cloud!`, "success");
        } else {
          notify(
            `Verified ${syncedSet.size} offline draft(s) in local snapshot! Connect Supabase anytime for cross-device sync.`,
            "sparkle"
          );
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [documents, isEffectivelyOffline, notify, settings.supabaseAnonKey, settings.supabaseUrl, syncQueue]
  );

  // Auto-sync when reconnecting
  useEffect(() => {
    if (
      ready &&
      !isEffectivelyOffline &&
      settings.autoSyncOnReconnect &&
      syncQueue.length > 0 &&
      getSupabaseConfig(settings.supabaseUrl, settings.supabaseAnonKey).configured
    ) {
      runSyncNow(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEffectivelyOffline, ready]);

  const saveEvaluation = useCallback(
    async (evalItem: EvaluationResponse) => {
      await putEvaluation(evalItem);
      setEvaluations((prev) => [evalItem, ...prev]);
      notify("Thank you for your sweet feedback! 💛", "sparkle");
    },
    [notify]
  );

  const restoreSeedData = useCallback(async () => {
    await resetDemoData();
    const reloaded = await initializeAndLoadAll();
    setDocuments(reloaded.documents);
    setFolders(reloaded.folders);
    setSyncQueue(reloaded.syncQueue);
    notify("Sample Photosynthesis & Fractions kit restored!", "sparkle");
  }, [notify]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      ready,
      documents,
      folders,
      syncQueue,
      settings,
      evaluations,
      isBrowserOnline,
      isEffectivelyOffline,
      isSyncing,
      health,
      getDocumentById,
      saveDocument,
      deleteDocumentById,
      duplicateDocument,
      toggleFavorite,
      createFolder,
      deleteFolderById,
      updateSettings,
      runSyncNow,
      saveEvaluation,
      restoreSeedData,
    }),
    [
      ready,
      documents,
      folders,
      syncQueue,
      settings,
      evaluations,
      isBrowserOnline,
      isEffectivelyOffline,
      isSyncing,
      health,
      getDocumentById,
      saveDocument,
      deleteDocumentById,
      duplicateDocument,
      toggleFavorite,
      createFolder,
      deleteFolderById,
      updateSettings,
      runSyncNow,
      saveEvaluation,
      restoreSeedData,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
