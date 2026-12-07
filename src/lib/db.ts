import { createClient } from "@supabase/supabase-js";
import type { LeverageMap } from "./schema";

// Server-only client — service role key MUST NOT reach the browser.
// The database lives in a dedicated schema of a shared Supabase project, so the
// client pins it: PostgREST would otherwise resolve `runs` against the first
// exposed schema. Defaults to `public` for a standalone project.
function buildClient(url: string, serviceRoleKey: string, schema: string) {
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
    db: { schema },
  });
}

let supabase: ReturnType<typeof buildClient> | null = null;

function getSupabase(): ReturnType<typeof buildClient> {
  if (supabase) return supabase;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase server credentials are not configured");
  }

  supabase = buildClient(url, serviceRoleKey, process.env.DB_SCHEMA?.trim() || "public");
  return supabase;
}

export type RunStatus = "pending" | "processing" | "completed" | "failed";

export interface RunRecord {
  id: string;
  created_at: string;
  input_jsonb: Record<string, unknown>;
  decision_jsonb: LeverageMap | null;
  pdf_storage_key: string | null;
  model_id: string | null;
  prompt_version: string | null;
  tokens_input: number | null;
  tokens_output: number | null;
  tokens_cache_read: number | null;
  cost_usd: number | null;
  confidence: string | null;
  status: RunStatus;
  error_message: string | null;
}

export async function insertRun(
  input: Record<string, unknown>
): Promise<string> {
  const { data, error } = await getSupabase()
    .from("runs")
    .insert({ input_jsonb: input, status: "pending" })
    .select("id")
    .single();

  if (error) throw new Error(`Failed to insert run: ${error.message}`);
  return data.id as string;
}

export async function updateRun(
  id: string,
  fields: Partial<Omit<RunRecord, "id" | "created_at">>
): Promise<void> {
  const { error } = await getSupabase().from("runs").update(fields).eq("id", id);
  if (error) throw new Error(`Failed to update run ${id}: ${error.message}`);
}

export async function getRun(id: string): Promise<RunRecord | null> {
  const { data, error } = await getSupabase()
    .from("runs")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as RunRecord;
}

export async function uploadPdf(
  runId: string,
  pdfBuffer: Buffer
): Promise<string> {
  const bucket = process.env.SUPABASE_PDF_BUCKET ?? "leverage-maps";
  const key = `${runId}.pdf`;

  const { error } = await getSupabase().storage
    .from(bucket)
    .upload(key, pdfBuffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (error) throw new Error(`Failed to upload PDF: ${error.message}`);
  return key;
}

export async function getSignedPdfUrl(
  storageKey: string,
  expiresInSeconds = 3600
): Promise<string> {
  const bucket = process.env.SUPABASE_PDF_BUCKET ?? "leverage-maps";
  const { data, error } = await getSupabase().storage
    .from(bucket)
    .createSignedUrl(storageKey, expiresInSeconds);

  if (error) throw new Error(`Failed to create signed URL: ${error.message}`);
  return data.signedUrl;
}
