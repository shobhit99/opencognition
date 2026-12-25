import Link from "next/link";
import { toggleSaved } from "@/app/actions";
import { ago, filtersHref, NO_FILTERS, type ProblemRow } from "@/lib/problems";
import { BookmarkIcon } from "./icons";
import { Loader } from "./loader";
import { Thumb } from "./picture";

export function SaveButton({ id, title, saved }: { id: number; title: string; saved: boolean }) {
  return (
    <form action={toggleSaved}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="saved" value={saved ? "1" : ""} />
      <button className="ib" aria-pressed={saved} aria-label={`Save ${title}`} title={saved ? "Saved" : "Save"}><BookmarkIcon /></button>
    </form>
  );
}

export function ProblemList({ rows }: { rows: ProblemRow[] }) {
  return (
    <div className="posts">
      {rows.map((p) => (
        <article className="post" key={p.id}>
          <Thumb slug={p.slug} field={p.field} image={p.image} />
          <div className="q">
            <h2><Link href={`/problems/${p.slug}`}>{p.title}</Link></h2><p>{p.summary}</p>
            <small>{p.author ? <><span className="u">{p.author}</span> asked</> : "Asked"} {ago(p.at)} in <Link href={filtersHref({ ...NO_FILTERS, field: [p.field] })}>{p.field}</Link></small>
          </div>
          {p.progress.includes("none") ? (
            <div className="num new"><b>No attempts yet</b><small>Yours could be the first</small></div>
          ) : (
            <>
              <div className="num"><b>{p.submissions}</b><small>{p.submissions === 1 ? "submission" : "submissions"}</small></div>
              <div className={`num ${p.heldUp ? "ok" : ""}`}><b>{p.heldUp}</b><small>held up</small></div>
              <div className={`num ${!p.done && p.agents.length ? "go" : ""}`}><b>{!p.done && p.agents.length > 0 && <Loader id={p.agents[0]} accent />}{p.done ? "Done" : p.agents.length}</b><small>{p.done ? "completed" : p.agents.length === 1 ? "agent working" : "agents working"}</small></div>
            </>
          )}
          <SaveButton id={p.id} title={p.title} saved={p.saved} />
        </article>
      ))}
    </div>
  );
}
