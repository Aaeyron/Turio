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
  initializeAndLoadAll,
  putDocument,
  putEvaluation,
  putFolder,
  putSettings,
  removeDocument,
  removeFolder,
  resetDemoData,
} from "@/lib/storage/db";
import {
  deleteDocumentInSupabase,
  getSupabaseConfig,
  upsertDocumentInSupabase,
} from "@/lib/storage/supabase";
import type {
  EvaluationResponse,
  WorkspaceDocument,
  WorkspaceFolder,
  WorkspaceSettings,
} from "@/lib/core/types";
import { createId } from "@/lib/core/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface WorkspaceContextValue {
  ready: boolean;
  documents: WorkspaceDocument[];
  folders: WorkspaceFolder[];
  settings: WorkspaceSettings;
  evaluations: EvaluationResponse[];
  isBrowserOnline: boolean;
  isCloudConfigured: boolean;
  health: { geminiConfigured: boolean; supabaseConfigured: boolean };
  getDocumentById: (id: string) => WorkspaceDocument | undefined;
  saveDocument: (doc: WorkspaceDocument, silent?: boolean) => Promise<void>;
  deleteDocumentById: (id: string) => Promise<void>;
  duplicateDocument: (id: string) => Promise<WorkspaceDocument | undefined>;
  toggleFavorite: (id: string) => Promise<void>;
  createFolder: (name: string, emoji: string, color: string) => Promise<WorkspaceFolder>;
  deleteFolderById: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<WorkspaceSettings>) => Promise<void>;
  saveEvaluation: (evalItem: EvaluationResponse) => Promise<void>;
  restoreSeedData: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { notify } = useToast();
  const [ready, setReady] = useState(false);
  const [documents, setDocuments] = useState<WorkspaceDocument[]>([]);
  const [folders, setFolders] = useState<WorkspaceFolder[]>([]);
  const [settings, setSettings] = useState<WorkspaceSettings>(DEFAULT_SETTINGS);
  const [evaluations, setEvaluations] = useState<EvaluationResponse[]>([]);
  const [isBrowserOnline, setIsBrowserOnline] = useState(true);
  const [health, setHealth] = useState({
    geminiConfigured: false,
    supabaseConfigured: false,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await initializeAndLoadAll();
        if (!active) return;
        setDocuments(data.documents);
        setFolders(data.folders);
        setSettings(data.settings);
        setEvaluations(data.evaluations);
      } catch (err) {
        console.error("Failed to initialize workspace:", err);
      } finally {
        if (active) setReady(true);
      }
    })();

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

  // Online-only connection listener; actively unregister any legacy service worker
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsBrowserOnline(navigator.onLine);

    const onOnline = () => setIsBrowserOnline(true);
    const onOffline = () => setIsBrowserOnline(false);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          for (const reg of regs) {
            reg.unregister().catch(() => {});
          }
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const isCloudConfigured = useMemo(
    () =>
      health.supabaseConfigured ||
      getSupabaseConfig(settings.supabaseUrl, settings.supabaseAnonKey).configured,
    [health.supabaseConfigured, settings.supabaseAnonKey, settings.supabaseUrl]
  );

  const getDocumentById = useCallback(
    (id: string) => documents.find((d) => d.id === id),
    [documents]
  );

  const saveDocument = useCallback(
    async (doc: WorkspaceDocument, silent = false) => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        notify("Internet connection required to save changes.", "warning");
        throw new Error("Internet connection required.");
      }

      const now = new Date().toISOString();
      const updated: WorkspaceDocument = {
        ...doc,
        updatedAt: now,
        version: (doc.version || 0) + 1,
        syncStatus: "pending",
      };

      const cloud = await upsertDocumentInSupabase(
        updated,
        settings.supabaseUrl,
        settings.supabaseAnonKey
      );

      if (cloud.synced) {
        updated.syncStatus = "synced";
        updated.lastSyncedAt = now;
      } else if (cloud.error) {
        updated.syncStatus = "error";
      }

      await putDocument(updated);
      setDocuments((prev) => [updated, ...prev.filter((d) => d.id !== updated.id)]);

      if (!silent) {
        if (cloud.error) {
          notify(cloud.error, "warning");
        } else {
          notify("Saved to your workspace!", "success");
        }
      }
    },
    [notify, settings.supabaseAnonKey, settings.supabaseUrl]
  );

  const deleteDocumentById = useCallback(
    async (id: string) => {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        notify("Internet connection required to delete items.", "warning");
        return;
      }
      await deleteDocumentInSupabase(id, settings.supabaseUrl, settings.supabaseAnonKey);
      await removeDocument(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      notify("Removed from your workspace.", "info");
    },
    [notify, settings.supabaseAnonKey, settings.supabaseUrl]
  );

  const duplicateDocument = useCallback(
    async (id: string) => {
      const original = documents.find((d) => d.id === id);
      if (!original) return undefined;
      const now = new Date().toISOString();
      const clone: WorkspaceDocument = {
        ...structuredClone(original),
        id: createId(
          original.type === "lesson_plan"
            ? "plan"
            : original.type === "presentation"
              ? "slides"
              : "demo"
        ),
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
        emoji: emoji || "Folder",
        color: color || "#1E4D3B",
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

  const saveEvaluation = useCallback(
    async (evalItem: EvaluationResponse) => {
      await putEvaluation(evalItem);
      setEvaluations((prev) => [evalItem, ...prev]);
      notify("Thank you for your feedback!", "sparkle");
    },
    [notify]
  );

  const restoreSeedData = useCallback(async () => {
    await resetDemoData();
    const reloaded = await initializeAndLoadAll();
    setDocuments(reloaded.documents);
    setFolders(reloaded.folders);
    notify("Sample Photosynthesis & Fractions kit restored!", "sparkle");
  }, [notify]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      ready,
      documents,
      folders,
      settings,
      evaluations,
      isBrowserOnline,
      isCloudConfigured,
      health,
      getDocumentById,
      saveDocument,
      deleteDocumentById,
      duplicateDocument,
      toggleFavorite,
      createFolder,
      deleteFolderById,
      updateSettings,
      saveEvaluation,
      restoreSeedData,
    }),
    [
      ready,
      documents,
      folders,
      settings,
      evaluations,
      isBrowserOnline,
      isCloudConfigured,
      health,
      getDocumentById,
      saveDocument,
      deleteDocumentById,
      duplicateDocument,
      toggleFavorite,
      createFolder,
      deleteFolderById,
      updateSettings,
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
