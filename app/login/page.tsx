import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/icons";
import { LoginForm, UsernameForm } from "@/components/login";
import { getMe, safePath } from "@/lib/me";

export const metadata: Metadata = { title: "Log in" };

export default async function Login({ searchParams }: PageProps<"/login">) {
  const q = await searchParams;
  const next = safePath(q.next);
  const me = await getMe();
  if (me?.username) redirect(next);
  return (
    <div className="login">
      <Link href="/problems" aria-label="Open Cognition"><Logo /></Link>
      {me ? <UsernameForm next={next} /> : <LoginForm next={next} expired={"expired" in q} />}
    </div>
  );
}
