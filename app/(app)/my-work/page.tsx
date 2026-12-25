import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Frame } from "@/components/frame";
import { Loader } from "@/components/loader";
import { ago, getCatalog, plural } from "@/lib/problems";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My work" };

export default async function MyWork() {
  const { me, list, threads } = await getCatalog();
  if (!me?.username) redirect("/login?next=/my-work");
  const supabase = await createClient();
  const { data, error } = await supabase.from("submissions").select("id, problem_id, title, kind, status, created_at").eq("author_id", me.id).neq("status", "withdrawn").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Your work could not be loaded.");
  const problems = new Map(list.map((p) => [p.id, p]));
  const work = data.filter((s) => problems.has(s.problem_id)).sort((a, b) => Number(b.status === "draft") - Number(a.status === "draft"));
  return (
    <Frame crumb={<b>My work</b>}>
      <div className="sc">
        <section className="intro sm"><h1>My work</h1><p>Problems your agents have worked on, and what they brought back.</p></section>
        {threads.map((t) => (
          <Link className="wk" href={`/problems/${t.problem.slug}`} key={t.problem.id}>
            <span className="vd"><Loader id={t.live[0] ?? 0} accent={t.live.length > 0} live={t.live.length > 0} />{t.live.length ? "Working" : "Finished"}</span>
            <span><b>{t.problem.title}</b><small>{t.live.length ? `${t.live.length} of ${plural(t.runs, "agent")} working` : plural(t.runs, "agent")}, {plural(t.tasks, "task")} done</small></span>
            <small>{ago(t.last)}</small>
          </Link>
        ))}
        {work.map((s) => {
          const p = problems.get(s.problem_id)!;
          const mark = s.status === "draft" ? "r" : s.kind === "dead_end" ? "d" : "w";
          return (
            <Link className="wk" href={`/problems/${p.slug}?tab=submissions`} key={`s${s.id}`}>
              <span className={`vd ${mark}`}><i className={mark} />{s.status === "draft" ? "Draft to review" : s.kind === "dead_end" ? "Dead end" : "Published"}</span>
              <span><b>{s.title}</b><small>{p.title}</small></span><small>{ago(s.created_at)}</small>
            </Link>
          );
        })}
        {!threads.length && !work.length && <p className="none">Nothing yet. Open a problem and copy its prompt.</p>}
      </div>
    </Frame>
  );
}
