import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SyncQueueItem, WorkspaceDocument } from "./types";

let cachedClient: SupabaseClient | null = null;
let cachedKey = "";

export function getSupabaseConfig(overrideUrl?: string, overrideAnon?: string) {
  const url = (overrideUrl || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const anonKey = (overrideAnon || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
  };
}

export function getSupabaseClient(
  overrideUrl?: string,
  overrideAnon?: string
): SupabaseClient | null {
  const { url, anonKey, configured } = getSupabaseConfig(overrideUrl, overrideAnon);
  if (!configured) return null;
  const sig = `${url}|${anonKey}`;
  if (cachedClient && cachedKey === sig) return cachedClient;
  cachedClient = createClient(url, anonKey);
  cachedKey = sig;
  return cachedClient;
}

export async function syncQueueWithSupabase(
  queue: SyncQueueItem[],
  documents: WorkspaceDocument[],
  overrideUrl?: string,
  overrideAnon?: string
): Promise<{
  mode: "supabase" | "local-snapshot";
  syncedDocIds: string[];
  failed: { id: string; error: string }[];
}> {
  const client = getSupabaseClient(overrideUrl, overrideAnon);
  const syncedDocIds: string[] = [];
  const failed: { id: string; error: string }[] = [];

  if (!client) {
    // Graceful local-only mode: mark queue flushed as locally verified snapshot
    return {
      mode: "local-snapshot",
      syncedDocIds: queue.map((q) => q.docId),
      failed: [],
    };
  }

  const { data: sessionData } = await client.auth.getSession();
  const userId = sessionData.session?.user?.id;
  if (!userId) {
    return {
      mode: "supabase",
      syncedDocIds: [],
      failed: queue.map((q) => ({
        id: q.id,
        error: "Sign in to your Supabase account in Settings to sync to the cloud.",
      })),
    };
  }

  for (const item of queue) {
    try {
      if (item.action === "delete") {
        const { error } = await client
          .from("turio_documents")
          .delete()
          .eq("id", item.docId)
          .eq("user_id", userId);
        if (error) throw error;
        syncedDocIds.push(item.docId);
      } else {
        const doc = documents.find((d) => d.id === item.docId);
        if (!doc) {
          syncedDocIds.push(item.docId);
          continue;
        }
        const { error } = await client.from("turio_documents").upsert({
          id: doc.id,
          user_id: userId,
          type: doc.type,
          title: doc.title,
          description: doc.description,
          folder_id: doc.folderId,
          tags: doc.tags,
          favorite: doc.favorite,
          status: doc.status,
          source: doc.source,
          content: doc.content,
          version: doc.version,
          created_at: doc.createdAt,
          updated_at: doc.updatedAt,
        });
        if (error) throw error;
        syncedDocIds.push(item.docId);
      }
    } catch (err) {
      failed.push({
        id: item.id,
        error: err instanceof Error ? err.message : "Sync failed",
      });
    }
  }

  return { mode: "supabase", syncedDocIds, failed };
}
