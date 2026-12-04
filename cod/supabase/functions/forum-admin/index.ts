import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

async function sameSecret(input: string, expected: string) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(input)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  return left.every((value, index) => value === right[index]);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const adminCode = Deno.env.get("FORUM_ADMIN_CODE");
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!adminCode || !url || !serviceKey) return json({ error: "Server configuration incomplete" }, 500);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }

  const code = typeof body.code === "string" ? body.code : "";
  if (!(await sameSecret(code, adminCode))) return json({ error: "Unauthorized" }, 401);
  if (body.action === "verify") return json({ valid: true });

  const db = createClient(url, serviceKey, { auth: { persistSession: false } });
  // Supabase IDs may arrive as numbers or strings depending on the table schema.
  const rawId = body.id;
  const id = typeof rawId === "string" || typeof rawId === "number" ? String(rawId) : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!id || (typeof rawId === "number" && !Number.isSafeInteger(rawId))) {
    return json({ error: "Missing or invalid record id" }, 400);
  }

  let result;
  switch (body.action) {
    case "edit-post":
      if (!content || content.length > 5000) return json({ error: "Invalid content" }, 400);
      result = await db.from("forum_posts").update({ content }).eq("id", id);
      break;
    case "edit-reply":
      if (!content || content.length > 1000) return json({ error: "Invalid content" }, 400);
      result = await db.from("forum_replies").update({ content }).eq("id", id);
      break;
    case "delete-post": {
      const { data: post, error: lookupError } = await db.from("forum_posts")
        .select("media_path").eq("id", id).single();
      if (lookupError) return json({ error: lookupError.message }, 400);
      if (post.media_path) {
        const { error } = await db.storage.from("forum-media").remove([post.media_path]);
        if (error) return json({ error: error.message }, 400);
      }
      result = await db.from("forum_posts").delete().eq("id", id);
      break;
    }
    case "delete-reply":
      result = await db.from("forum_replies").delete().eq("id", id);
      break;
    default:
      return json({ error: "Unsupported action" }, 400);
  }

  if (result.error) return json({ error: result.error.message }, 400);
  return json({ ok: true });
});
