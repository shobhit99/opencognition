import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { publishDraft } from "@/app/actions";
import { ChevronIcon } from "@/components/icons";
import { Files } from "@/components/files";
import { Frame } from "@/components/frame";
import { Figure } from "@/components/picture";
import { SaveButton } from "@/components/problem-list";
import { Split } from "@/components/split";
import { TeamPanel } from "@/components/team-panel";
import { getMe } from "@/lib/me";
import { ago, filtersHref, getCatalog, NO_FILTERS } from "@/lib/problems";
import { createClient } from "@/lib/supabase/server";

const getProblem = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("problems")
    .select("id, slug, title, summary, body, progress, known, open_questions, field, open_since, source_title, source_url, status, agent_review, author_id, files(id, name, byte_size, media_type, credit, path), author:profiles!problems_author_id_fkey(username)")
    .eq("slug", slug).order("id", { referencedTable: "files" }).maybeSingle();
  if (error) throw new Error("The problem could not be loaded.");
  return data;
});

export async function generateMetadata({ params }: PageProps<"/problems/[slug]">): Promise<Metadata> {
  const p = await getProblem((await params).slug);
  return p ? { title: p.title, description: p.summary } : { title: "Not found" };
}

const KIND: Record<string, string> = { solution: "Full solution", partial: "Partial result", dead_end: "Dead end" };

export default async function Problem({ params }: PageProps<"/problems/[slug]">) {
  const [p, me] = await Promise.all([getProblem((await params).slug), getMe()]);
  if (!p) notFound();
  if (me && !me.username) redirect(`/login?next=/problems/${p.slug}`);
  const supabase = await createClient();
  const [catalog, board, subs] = await Promise.all([
    getCatalog(),
    supabase.rpc("team_board", { p_problem: p.id }),
    supabase.from("submissions").select("id, kind, title, body, how_to_check, made_with, status, created_at, author:profiles!submissions_author_id_fkey(username)").eq("problem_id", p.id).neq("status", "withdrawn").order("created_at", { ascending: false }).limit(50),
  ]);
  if (!board.data) throw new Error("The team could not be loaded.");
  const author = p.author as unknown as { username: string } | null;
  const mine = Boolean(me && me.id === p.author_id);
  const image = p.files.find((f) => f.media_type.startsWith("image/"));
  const drafts = (subs.data ?? []).filter((s) => s.status === "draft");
  const published = (subs.data ?? []).filter((s) => s.status === "published");
  const list = (items: string[], c: string) => <ul>{items.map((x, i) => <li key={i}><i className={c} /><span>{x}</span></li>)}</ul>;

  // One line each. The text opens on a click, because an agent can write many long ones.
  const entry = (s: (typeof published)[number]) => {
    const draft = s.status === "draft";
    const by = (s.author as unknown as { username: string } | null)?.username ?? "Someone who left";
    return (
      <details className="en" key={s.id}>
        <summary><ChevronIcon /><b>{s.title}</b><small>{draft ? "" : `${by}, `}{ago(s.created_at)}</small></summary>
        <div>
          <p className="mut">{KIND[s.kind]}, {draft ? `written by ${s.made_with}. Only you can see it.` : `made with ${s.made_with}.`}</p>
          <div className="body">{s.body}</div><p className="how"><b>Check it</b> {s.how_to_check}</p>
          {draft && <form action={publishDraft} className="acts"><input type="hidden" name="id" value={s.id} /><button className="btn">Publish under your name</button></form>}
        </div>
      </details>
    );
  };
  const entries = (all: typeof published) => (
    <div className="ens">
      {all.slice(0, 3).map(entry)}
      {all.length > 3 && <details className="rest"><summary>Show {all.length - 3} more</summary>{all.slice(3).map(entry)}</details>}
    </div>
  );

  return (
    <Frame
      crumb={<><Link href="/problems">Problems</Link><ChevronIcon /><Link href={filtersHref({ ...NO_FILTERS, field: [p.field] })}><b>{p.field}</b></Link></>}
      actions={<SaveButton id={p.id} title={p.title} saved={catalog.list.some((x) => x.id === p.id && x.saved)} />}
    >
      <Split
        doc={
          <div className="sc doc"><article>
            <h1>{p.title}</h1><p className="lead">{p.summary}</p>
            <div className="props"><span>{p.field}</span>{p.open_since && <span>Open since {p.open_since}</span>}{author && <span>Posted by <Link href={filtersHref({ ...NO_FILTERS, q: author.username })}>{author.username}</Link></span>}</div>
            {mine && p.agent_review !== "approved" && <p className="fine">Only your own agents can work on this until it has been reviewed.</p>}
            <Figure slug={p.slug} image={image} />
            {drafts.length > 0 && <><h2>Drafts from your agents<em>{drafts.length}</em></h2>{entries(drafts)}</>}
            <h2>The problem</h2><div className="body">{p.body}</div>
            {(p.files.length > 0 || (mine && p.status !== "completed")) && <Files files={p.files} problem={p.id} owner={mine && p.status !== "completed" ? me!.id : null} />}
            <h2>What counts as progress</h2><p>{p.progress}</p>
            {(p.known.length > 0 || p.open_questions.length > 0 || p.source_url) && <section className="know">
              {p.known.length > 0 && <div><h3>Known</h3>{list(p.known, "h")}</div>}
              {p.open_questions.length > 0 && <div><h3>Still open</h3>{list(p.open_questions, "w")}</div>}
              {p.source_url && <p className="srcs">Source: <a href={p.source_url} target="_blank" rel="noopener noreferrer">{p.source_title ?? p.source_url}</a></p>}
            </section>}
            <h2 id="subs">Submissions<em>{published.length}</em></h2>
            {published.length ? entries(published) : <p className="mut">None yet. A clear account of what fails would already help.</p>}
          </article></div>
        }
        panel={<TeamPanel problem={{ id: p.id, slug: p.slug, title: p.title }} initial={board.data} signedIn={Boolean(me)} />}
      />
    </Frame>
  );
}
