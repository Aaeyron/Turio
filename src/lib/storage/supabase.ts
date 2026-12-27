import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { WorkspaceDocument } from "@/lib/core/types";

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

export async function upsertDocumentInSupabase(
  doc: WorkspaceDocument,
  overrideUrl?: string,
  overrideAnon?: string
): Promise<{ synced: boolean; error?: string }> {
  const client = getSupabaseClient(overrideUrl, overrideAnon);
  if (!client) return { synced: false };

  const { data: sessionData } = await client.auth.getSession();
  const userId = sessionData.session?.user?.id;
  if (!userId) {
    return {
      synced: false,
      error: "Sign in to your Supabase account in Settings to save to the cloud.",
    };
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

  if (error) return { synced: false, error: error.message };
  return { synced: true };
}

export async function deleteDocumentInSupabase(
  docId: string,
  overrideUrl?: string,
  overrideAnon?: string
): Promise<{ synced: boolean; error?: string }> {
  const client = getSupabaseClient(overrideUrl, overrideAnon);
  if (!client) return { synced: false };

  const { data: sessionData } = await client.auth.getSession();
  const userId = sessionData.session?.user?.id;
  if (!userId) return { synced: false };

  const { error } = await client
    .from("turio_documents")
    .delete()
    .eq("id", docId)
    .eq("user_id", userId);

  if (error) return { synced: false, error: error.message };
  return { synced: true };
}
