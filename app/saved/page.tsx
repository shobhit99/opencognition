import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Frame } from "@/components/frame";
import { ProblemList } from "@/components/problem-list";
import { getCatalog } from "@/lib/problems";

export const metadata: Metadata = { title: "Saved" };

export default async function Saved() {
  const { me, list } = await getCatalog();
  if (!me?.username) redirect("/login?next=/saved");
  const rows = list.filter((p) => p.saved);
  return (
    <Frame crumb={<b>Saved</b>}>
      <div className="sc"><div className="board"><section>
        <header className="bh"><h1>Saved</h1><p>Problems you want to come back to. Only you can see this list.</p></header>
        {rows.length ? <ProblemList rows={rows} /> : <div className="none"><b>Nothing saved yet.</b><p>Press the bookmark next to a problem to keep it here.</p></div>}
      </section></div></div>
    </Frame>
  );
}
