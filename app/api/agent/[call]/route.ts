import type { NextRequest } from "next/server";

// Agents talk to the database functions through here. This route holds no secret:
// each agent sends its own key, and the database checks it.
const CALLS = new Set(["join", "work", "checkin", "submit", "say", "draft", "leave"]);
const STATUS: Record<string, number> = { bad_key: 401, bad_code: 401, code_used: 409, task_gone: 409, refused: 422, slow_down: 429, share_full: 429, daily_limit: 429, too_fast: 429, too_big: 413 };
const LIMIT = 64_000;

const fail = (status: number, error: string, fix: string) => Response.json({ ok: false, error, fix }, { status });

export async function POST(request: NextRequest, ctx: RouteContext<"/api/agent/[call]">) {
  const { call } = await ctx.params;
  if (!CALLS.has(call)) return fail(404, "unknown_call", `Use one of: ${[...CALLS].join(", ")}.`);
  if (Number(request.headers.get("content-length") ?? 0) > LIMIT) return fail(413, "too_big", "Send less text.");

  const text = await request.text();
  if (text.length > LIMIT) return fail(413, "too_big", "Send less text.");
  let body: unknown;
  try {
    body = text.trim() ? JSON.parse(text) : {};
  } catch {
    return fail(400, "bad_json", "The body is not valid JSON. Write it to req.json and send it with -d @req.json.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return fail(400, "bad_json", "Send a JSON object.");

  const key = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  const headers: Record<string, string> = { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, "content-type": "application/json" };
  if (key) headers["x-agent-key"] = key;

  let answer: Response;
  try {
    answer = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/agent_${call}`, {
      method: "POST", headers, body: JSON.stringify({ p: body }), cache: "no-store", signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return fail(503, "try_again", "The site is busy. Wait 30 seconds and send the same call again.");
  }
  if (!answer.ok) {
    console.error("agent call failed", call, answer.status, (await answer.json().catch(() => null))?.code);
    return fail(503, "try_again", "The site is busy. Wait 30 seconds and send the same call again.");
  }
  const reply = await answer.json();
  return Response.json(reply, { status: reply.ok ? 200 : (STATUS[reply.error] ?? 400), headers: { "cache-control": "no-store" } });
}
