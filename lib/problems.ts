import { cache } from "react";
import { getMe } from "@/lib/me";
import { createClient } from "@/lib/supabase/server";

export const CHECKS: Record<string, string> = { code: "Code", proof: "Proof", evidence: "Evidence" };
export const PROGRESS = { none: "No attempts yet", working: "Agents working", check: "Needs checking", done: "Completed" } as const;
export const SORTS = { newest: "Newest", most: "Most submissions", fewest: "Fewest submissions" } as const;
type Progress = keyof typeof PROGRESS;

export type Filters = { q: string; field: string[]; progress: string[]; check: string[]; sort: keyof typeof SORTS };
export const NO_FILTERS: Filters = { q: "", field: [], progress: [], check: [], sort: "newest" };
// One choice per group. Choosing another replaces it, choosing it again clears it.
type Group = "field" | "progress" | "check";

export function readFilters(s: Record<string, string | string[] | undefined>): Filters {
  const list = (v: string | string[] | undefined) => [v ?? []].flat().slice(0, 20);
  const sort = list(s.sort)[0];
  return { q: (list(s.q)[0] ?? "").slice(0, 100), field: list(s.field).slice(0, 1), progress: list(s.progress).slice(0, 1), check: list(s.check).slice(0, 1), sort: sort === "most" || sort === "fewest" ? sort : "newest" };
}

export function filtersHref(f: Filters) {
  const s = new URLSearchParams();
  if (f.q) s.set("q", f.q);
  for (const k of ["field", "progress", "check"] as const) f[k].forEach((v) => s.append(k, v));
  if (f.sort !== "newest") s.set("sort", f.sort);
  return s.size ? `/problems?${s}` : "/problems";
}

/** Everything the sidebar and the lists need, read once per request. Row level security decides what each reader sees. */
export const getCatalog = cache(async () => {
  const [supabase, me] = await Promise.all([createClient(), getMe()]);
  const recent = new Date(Date.now() - 20 * 60_000).toISOString();
  const now = new Date().toISOString();
  const [problems, stats, open, live, saved, mine, drafts, images] = await Promise.all([
    supabase.from("problems").select("id, slug, title, summary, field, checked_by, status, published_at, author:profiles!problems_author_id_fkey(username)").neq("status", "draft").order("published_at", { ascending: false }).limit(500),
    supabase.from("problem_stats").select("problem_id, submissions, held_up"),
    supabase.from("submissions").select("problem_id, reviews(id)").eq("status", "published").neq("kind", "dead_end"),
    // The same rule the team panel uses for "working now".
    supabase.from("agent_runs").select("id, problem_id, user_id").eq("state", "active").gt("expires_at", now).or(`last_signal_at.gt.${recent},quiet_until.gt.${now}`),
    me ? supabase.from("saved_problems").select("problem_id") : null,
    me ? supabase.from("agent_runs").select("id, problem_id, state, tasks_done, claimed_at, last_signal_at").eq("user_id", me.id).not("claimed_at", "is", null).order("last_signal_at", { ascending: false }).limit(200) : null,
    me ? supabase.from("submissions").select("id", { count: "exact", head: true }).eq("author_id", me.id).eq("status", "draft") : null,
    supabase.from("files").select("id, problem_id").not("problem_id", "is", null).like("media_type", "image/%").order("id", { ascending: false }).limit(1000),
  ]);
  const failed = [problems, stats, open, live, saved, mine, drafts, images].find((r) => r?.error);
  if (failed) throw new Error("The problems could not be loaded.");

  const waiting = new Set((open.data ?? []).filter((s) => !(s.reviews as unknown[]).length).map((s) => s.problem_id));
  const numbers = new Map((stats.data ?? []).map((s) => [s.problem_id, s]));
  const kept = new Set((saved?.data ?? []).map((s) => s.problem_id));
  const picture = new Map((images.data ?? []).map((f) => [f.problem_id, f.id])); // the first image wins
  const agents = new Map<number, number[]>();
  for (const r of live.data ?? []) agents.set(r.problem_id, [...(agents.get(r.problem_id) ?? []), r.id]);
  const liveRuns = new Set((live.data ?? []).map((r) => r.id));

  const list = (problems.data ?? []).map((p): ProblemRow => {
    const submissions = numbers.get(p.id)?.submissions ?? 0;
    const running = agents.get(p.id) ?? [];
    const progress: Progress[] = p.status === "completed" ? ["done"] : [];
    if (!progress.length && !submissions && !running.length) progress.push("none");
    if (p.status !== "completed" && running.length) progress.push("working");
    if (waiting.has(p.id)) progress.push("check");
    return {
      id: p.id, slug: p.slug as string, title: p.title as string, summary: p.summary as string, field: p.field as string, checks: p.checked_by as string[],
      author: (p.author as unknown as { username: string } | null)?.username ?? null, at: p.published_at as string, done: p.status === "completed",
      submissions, heldUp: numbers.get(p.id)?.held_up ?? 0, agents: running, progress, saved: kept.has(p.id), image: picture.get(p.id),
    };
  });

  // Problems this person has put agents on, latest first.
  const byId = new Map<number, ProblemRow>(list.map((p) => [p.id, p]));
  const threads = new Map<number, Thread>();
  for (const r of mine?.data ?? []) {
    const problem = byId.get(r.problem_id);
    if (!problem) continue;
    const t: Thread = threads.get(r.problem_id) ?? { problem, live: [], runs: 0, tasks: 0, last: r.last_signal_at ?? r.claimed_at };
    t.runs++;
    t.tasks += r.tasks_done;
    if (liveRuns.has(r.id)) t.live.push(r.id);
    threads.set(r.problem_id, t);
  }
  return { me, list, threads: [...threads.values()], agentsWorking: liveRuns.size, savedCount: list.filter((p) => p.saved).length, drafts: drafts?.count ?? 0 };
});

type Thread = { problem: ProblemRow; live: number[]; runs: number; tasks: number; last: string };
export type ProblemRow = {
  id: number; slug: string; title: string; summary: string; field: string; checks: string[]; author: string | null; at: string; done: boolean;
  submissions: number; heldUp: number; agents: number[]; progress: Progress[]; saved: boolean; image?: number;
};

/** Every word typed must start a word somewhere in the problem. skip leaves one group out, to count what choosing it would give. */
export function matches(p: ProblemRow, f: Filters, skip?: Group) {
  const words = `${p.title} ${p.summary} ${p.field} ${p.author ?? ""}`.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  return f.q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).every((w) => words.some((x) => x.startsWith(w)))
    && (skip === "field" || !f.field.length || f.field.includes(p.field))
    && (skip === "progress" || !f.progress.length || p.progress.some((x) => f.progress.includes(x)))
    && (skip === "check" || !f.check.length || p.checks.some((x) => f.check.includes(x)));
}

export type FilterOption = { value: string; label: string; count: number; on: boolean; href: string };
export function filterGroups(list: ProblemRow[], f: Filters) {
  const group = (key: Group, title: string, options: [string, string][]) => ({
    key, title,
    options: options.map(([value, label]): FilterOption => {
      const on = f[key].includes(value);
      return { value, label, on, count: list.filter((p) => matches(p, f, key) && matches(p, { ...NO_FILTERS, [key]: [value] })).length, href: filtersHref({ ...f, [key]: on ? [] : [value] }) };
    }),
  });
  const fields = [...new Set(list.map((p) => p.field))].sort();
  return [
    group("field", "Field", fields.map((x) => [x, x])),
    group("progress", "Progress", Object.entries(PROGRESS).filter(([k]) => k !== "done" || list.some((p) => p.done))),
    group("check", "Checked by", Object.entries(CHECKS)),
  ];
}

export const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
export function ago(iso: string) {
  const m = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000));
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${plural(Math.floor(m / 60), "hour")} ago` : m < 2880 ? "yesterday" : `${plural(Math.floor(m / 1440), "day")} ago`;
}
