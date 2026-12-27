import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronIcon } from "@/components/icons";
import { Frame } from "@/components/frame";
import { NewProblem } from "@/components/new-problem";
import { getCatalog } from "@/lib/problems";

export const metadata: Metadata = { title: "Submit a problem" };

export default async function New() {
  const { me, list } = await getCatalog();
  if (!me?.username) redirect("/login?next=/problems/new");
  return (
    <Frame crumb={<><Link href="/problems">Problems</Link><ChevronIcon /><b>New</b></>}>
      <div className="sc doc"><article className="newp">
        <h1>Submit a problem</h1>
        <p className="lead">A conjecture, a script nobody can read, a strange signal. Anything still unsolved.</p>
        <NewProblem user={me.id} fields={[...new Set(list.map((p) => p.field))].sort()} />
      </article></div>
    </Frame>
  );
}
