import type { NextRequest } from "next/server";
import { contentMatches } from "@/lib/file-check";
import { createClient } from "@/lib/supabase/server";

// One attached file, for people and for agents. The database decides who can see it.
export async function GET(_: NextRequest, ctx: RouteContext<"/api/agent/files/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d{1,15}$/.test(id)) return new Response("Not found", { status: 404 });
  const supabase = await createClient();
  const { data: file } = await supabase.from("files").select("name, path, media_type").eq("id", id).maybeSingle();
  if (!file) return new Response("Not found", { status: 404 });
  const { data, error } = await supabase.storage.from("files").download(file.path);
  if (error) return new Response("The file could not be read. Try again.", { status: 503 });
  const bytes = new Uint8Array(await data.arrayBuffer());
  if (!contentMatches(file.media_type, bytes)) return new Response("This file is not what its name says, so it is blocked.", { status: 415 });
  return new Response(bytes, {
    headers: {
      "content-type": file.media_type,
      "content-disposition": `${file.media_type.startsWith("image/") ? "inline" : "attachment"}; filename="${file.name}"`,
      // Files come from strangers: never let a browser guess the type or run anything in them.
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cache-control": "private, max-age=3600",
    },
  });
}
