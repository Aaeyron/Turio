import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { SEED_DOCUMENTS, SEED_FOLDERS } from "./seed";
import type {
  EvaluationResponse,
  WorkspaceDocument,
  WorkspaceFolder,
  WorkspaceSettings,
} from "@/lib/core/types";

interface TurioDB extends DBSchema {
  documents: {
    key: string;
    value: WorkspaceDocument;
    indexes: { "by-type": string; "by-updated": string };
  };
  folders: {
    key: string;
    value: WorkspaceFolder;
  };
  settings: {
    key: string;
    value: WorkspaceSettings;
  };
  evaluations: {
    key: string;
    value: EvaluationResponse;
  };
}

const DB_NAME = "your-friendly-turio-db";
const DB_VERSION = 2;

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  id: "default",
  studentName: "Future Educator",
  schoolOrProgram: "BSED / BEED",
  defaultLanguage: "English",
  preferredTemplate: "4as",
  aiApiKeyOverride: "",
  supabaseUrl: "",
  supabaseAnonKey: "",
  streakDays: 3,
  lastActiveDate: new Date().toISOString().slice(0, 10),
};

let dbPromise: Promise<IDBPDatabase<TurioDB>> | null = null;

function getDB(): Promise<IDBPDatabase<TurioDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TurioDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("documents")) {
          const docStore = db.createObjectStore("documents", { keyPath: "id" });
          docStore.createIndex("by-type", "type");
          docStore.createIndex("by-updated", "updatedAt");
        }
        if (!db.objectStoreNames.contains("folders")) {
          db.createObjectStore("folders", { keyPath: "id" });
        }
        if (db.objectStoreNames.contains("syncQueue" as never)) {
          db.deleteObjectStore("syncQueue" as never);
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("evaluations")) {
          db.createObjectStore("evaluations", { keyPath: "id" });
        }
      },
    });
  }
  return dbPromise;
}

export async function initializeAndLoadAll(): Promise<{
  documents: WorkspaceDocument[];
  folders: WorkspaceFolder[];
  settings: WorkspaceSettings;
  evaluations: EvaluationResponse[];
}> {
  const db = await getDB();

  const existingSettings = await db.get("settings", "default");
  const settings: WorkspaceSettings = existingSettings
    ? { ...DEFAULT_SETTINGS, ...existingSettings }
    : { ...DEFAULT_SETTINGS };
  if (!existingSettings) {
    await db.put("settings", settings);
  }

  let folders = await db.getAll("folders");
  if (folders.length === 0) {
    const tx = db.transaction("folders", "readwrite");
    for (const f of SEED_FOLDERS) {
      await tx.store.put(f);
    }
    await tx.done;
    folders = [...SEED_FOLDERS];
  }

  let documents = await db.getAll("documents");
  if (documents.length === 0 && !existingSettings) {
    const tx = db.transaction("documents", "readwrite");
    for (const d of SEED_DOCUMENTS) {
      await tx.store.put(d);
    }
    await tx.done;
    documents = [...SEED_DOCUMENTS];
  }

  documents.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const evaluations = await db.getAll("evaluations");
  evaluations.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return { documents, folders, settings, evaluations };
}

export async function putDocument(doc: WorkspaceDocument): Promise<void> {
  const db = await getDB();
  await db.put("documents", doc);
}

export async function removeDocument(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("documents", id);
}

export async function putFolder(folder: WorkspaceFolder): Promise<void> {
  const db = await getDB();
  await db.put("folders", folder);
}

export async function removeFolder(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("folders", id);
}

export async function putSettings(settings: WorkspaceSettings): Promise<void> {
  const db = await getDB();
  await db.put("settings", settings);
}

export async function putEvaluation(evalItem: EvaluationResponse): Promise<void> {
  const db = await getDB();
  await db.put("evaluations", evalItem);
}

export async function resetDemoData(): Promise<void> {
  const db = await getDB();
  await db.clear("documents");
  await db.clear("folders");
  for (const f of SEED_FOLDERS) {
    await db.put("folders", f);
  }
  for (const d of SEED_DOCUMENTS) {
    await db.put("documents", d);
  }
}
