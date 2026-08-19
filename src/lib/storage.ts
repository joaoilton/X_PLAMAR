import "server-only";

import { createClient } from "@supabase/supabase-js";

const BUCKET = "media";

let adminClient: ReturnType<typeof createClient> | null = null;

function getAdminClient() {
  if (adminClient) return adminClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase não está configurado. Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  adminClient = createClient(url, key, {
    auth: { persistSession: false },
  });
  return adminClient;
}

let bucketReady: Promise<void> | null = null;

async function ensureBucket() {
  if (!bucketReady) {
    bucketReady = (async () => {
      const client = getAdminClient();
      const { data } = await client.storage.getBucket(BUCKET);
      if (!data) {
        await client.storage.createBucket(BUCKET, { public: true });
      }
    })().catch(() => {
      // Se não tiver permissão para criar o bucket, seguimos — ele pode já existir
      // ou ter sido criado manualmente no painel do Supabase.
    });
  }
  return bucketReady;
}

export async function uploadBuffer(params: {
  buffer: Buffer;
  path: string;
  contentType: string;
}): Promise<string> {
  await ensureBucket();
  const client = getAdminClient();

  const { error } = await client.storage.from(BUCKET).upload(params.path, params.buffer, {
    contentType: params.contentType,
    upsert: true,
  });

  if (error) {
    throw new Error(`Falha ao enviar arquivo para o storage: ${error.message}`);
  }

  const { data } = client.storage.from(BUCKET).getPublicUrl(params.path);
  return data.publicUrl;
}

export function buildStoragePath(folder: string, filename: string) {
  const timestamp = Date.now();
  const safeName = filename.replace(/[^a-zA-Z0-9.\-_]/g, "-");
  return `${folder}/${timestamp}-${safeName}`;
}

export async function deleteObject(path: string): Promise<void> {
  const client = getAdminClient();
  const { error } = await client.storage.from(BUCKET).remove([path]);
  if (error) {
    throw new Error(`Falha ao remover arquivo do storage: ${error.message}`);
  }
}

export function storagePathFromPublicUrl(url: string): string | null {
  const marker = `/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length));
}
