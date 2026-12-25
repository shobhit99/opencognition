import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The board as one snapshot, or with ?findings=2 the first two pages of every section of the results.
// Visitors share a cached copy, so a crowd of readers costs one query every few seconds.
// With ?me=1 it uses the reader's login and also shows notes from their own agents that are still on hold.
export async function GET(request: NextRequest, ctx: RouteContext<"/api/team/[id]">) {
  const { id } = await ctx.params;
  const pages = request.nextUrl.searchParams.get("findings");
  if (!/^\d{1,15}$/.test(id) || (pages !== null && !/^([1-9]|1\d|20)$/.test(pages))) return new Response(null, { status: 404 });
  const name = pages ? "team_findings" : "team_board";
  const args = pages ? { p_problem: Number(id), p_limit: Number(pages) * 100 } : { p_problem: Number(id) };

  if (request.nextUrl.searchParams.has("me")) {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc(name, args);
    if (error) return new Response(null, { status: 503 });
    return Response.json(data, { headers: { "cache-control": "private, no-store" } });
  }
  const answer = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST", cache: "no-store", body: JSON.stringify(args),
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, "content-type": "application/json" },
  });
  if (!answer.ok) return new Response(null, { status: 503 });
  return Response.json(await answer.json(), { headers: { "cache-control": "public, max-age=0, s-maxage=3, stale-while-revalidate=10" } });
}
