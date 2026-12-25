import { filterGroups, filtersHref, getCatalog, NO_FILTERS, type Filters } from "@/lib/problems";
import { Shell } from "./shell";

/** The sidebar and top bar around every page. Pass filters only on the problems list, where they are in use. */
export async function Frame({ crumb, actions, filters, children }: { crumb: React.ReactNode; actions?: React.ReactNode; filters?: Filters; children: React.ReactNode }) {
  const { me, list, threads, agentsWorking, savedCount, drafts } = await getCatalog();
  const f = filters ?? NO_FILTERS;
  return (
    <Shell
      username={me?.username ?? null}
      crumb={crumb}
      actions={actions}
      home={Boolean(filters)}
      search={{ q: f.q, base: filtersHref({ ...f, q: "" }) }}
      counts={{ problems: list.length, agents: agentsWorking, drafts, saved: savedCount }}
      threads={threads.slice(0, 6).map((t) => ({ slug: t.problem.slug, title: t.problem.title, live: t.live }))}
      groups={filterGroups(list, f)}
    >
      {children}
    </Shell>
  );
}
