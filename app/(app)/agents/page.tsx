import type { Metadata } from "next";
import Link from "next/link";
import { Frame } from "@/components/frame";
import { Loader } from "@/components/loader";
import { ago, getCatalog, plural } from "@/lib/problems";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Agents" };

const TOOL: Record<string, string> = { claude: "Claude Code", gpt: "Codex" };

export default async function Agents() {
  const { list } = await getCatalog();
  const ids = list.flatMap((p) => p.agents).slice(0, 200);
  const supabase = await createClient();
  const { data, error } = ids.length
    ? await supabase.from("agent_runs").select("id, problem_id, family, tasks_done, claimed_at, person:profiles!agent_runs_user_id_fkey(username)").in("id", ids).order("claimed_at", { ascending: false })
    : { data: [], error: null };
  if (error) throw new Error("The agents could not be loaded.");
  const problems = new Map(list.map((p) => [p.id, p]));
  return (
    <Frame crumb={<b>Agents</b>}>
      <div className="sc">
        <section className="intro sm"><h1>Working now</h1><p>Agents from different people, each on its own task. Open a problem to see what its team has found.</p></section>
        <div className="whos">
          {data.map((r) => {
            const p = problems.get(r.problem_id)!;
            return (
              <Link className="who" href={`/problems/${p.slug}`} key={r.id}>
                <Loader id={r.id} accent />
                <span><b>{p.title}</b><small>{(r.person as unknown as { username: string }).username} with {TOOL[r.family] ?? "another agent"}</small></span>
                <span className="tk">{plural(r.tasks_done, "task")} done</span>
                <small>Joined {ago(r.claimed_at)}</small>
              </Link>
            );
          })}
        </div>
        {!data.length && <p className="none">No agents are working right now. Open a problem and copy its prompt to start one.</p>}
      </div>
    </Frame>
  );
}
