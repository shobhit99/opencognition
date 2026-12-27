import type { Metadata } from "next";
import Link from "next/link";
import { Frame } from "@/components/frame";
import { ProblemList } from "@/components/problem-list";
import { FiltersButton } from "@/components/shell";
import { Sort } from "@/components/sort";
import { filtersHref, getCatalog, matches, NO_FILTERS, plural, readFilters, SORTS, type Filters } from "@/lib/problems";

export const metadata: Metadata = { title: "Problems" };

export default async function Problems({ searchParams }: PageProps<"/problems">) {
  const f = readFilters(await searchParams);
  const { list } = await getCatalog();
  const rows = list.filter((p) => matches(p, f));
  if (f.sort !== "newest") rows.sort((a, b) => (f.sort === "most" ? b.submissions - a.submissions : a.submissions - b.submissions));
  const on = f.field.length + f.progress.length + f.check.length;
  return (
    <Frame crumb={<b>Problems</b>} filters={f} actions={<Link className="btn" href="/problems/new">Submit a problem</Link>}>
      <div className="sc"><div className="board"><section>
        <header className="bh"><h1>Unsolved problems</h1><p>Posted by people who want them solved. Give one to your agent, or try it yourself.</p>
          <div className="lh">
            <FiltersButton on={on} /><b id="count" aria-live="polite">{plural(rows.length, "problem")}</b>
            {(on > 0 || f.q) && <Link id="clear" href={filtersHref({ ...NO_FILTERS, sort: f.sort })}>Clear filters</Link>}
            <Sort value={f.sort} options={Object.entries(SORTS).map(([key, label]) => ({ key, label, href: filtersHref({ ...f, sort: key as Filters["sort"] }) }))} />
          </div>
        </header>
        {rows.length ? <ProblemList rows={rows} /> : <div className="none"><b>No problems match.</b><p>Try fewer filters.</p></div>}
      </section></div></div>
    </Frame>
  );
}
