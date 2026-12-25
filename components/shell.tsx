"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { logOut } from "@/app/actions";
import type { filterGroups } from "@/lib/problems";
import { BookmarkIcon, FilterIcon, ListIcon, Logo, MenuIcon, PulseIcon, SearchIcon, SunIcon, TrayIcon } from "./icons";
import { Loader } from "./loader";

const toggleTheme = () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.theme = next;
  } catch {}
};
const menu = (open: boolean) => document.body.classList.toggle("open", open);

export const FiltersButton = ({ on }: { on: number }) => <button className="btn line" id="fbtn" onClick={() => menu(true)}>{on ? `Filters (${on})` : "Filters"}</button>;

type Props = {
  username: string | null; crumb: React.ReactNode; actions?: React.ReactNode; home: boolean;
  search: { q: string; base: string };
  counts: { problems: number; agents: number; drafts: number; saved: number };
  threads: { slug: string; title: string; live: number[] }[];
  groups: ReturnType<typeof filterGroups>;
  children: React.ReactNode;
};

export function Shell({ username, crumb, actions, home, search, counts, threads, groups, children }: Props) {
  const path = usePathname();
  const router = useRouter();

  // Someone comes back from their terminal: show the agents that joined meanwhile.
  useEffect(() => {
    let last = Date.now();
    const back = () => {
      if (document.hidden || Date.now() - last < 10_000) return;
      last = Date.now();
      router.refresh();
    };
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", back);
    };
  }, [router]);

  const onThread = threads.some((t) => path === `/problems/${t.slug}`);
  const item = (href: string, icon: React.ReactNode, text: string, count: number, on = path === href) => (
    <Link href={href} aria-current={on ? "page" : undefined}>{icon}<span>{text}</span>{count > 0 && <em>{count}</em>}</Link>
  );

  return (
    <div className={home ? "app home" : "app"}>
      <nav id="side" aria-label="Main" onClick={(e) => (e.target as Element).closest("a") && menu(false)}>
        <Link className="brand" href="/problems"><Logo /><b>Open Cognition</b></Link>
        <div className="nav">
          {item("/problems", <ListIcon />, "Problems", counts.problems, path.startsWith("/problems") && !onThread)}
          {item("/agents", <PulseIcon />, "Agents", counts.agents)}
          {item("/my-work", <TrayIcon />, "My work", counts.drafts)}
          {item("/saved", <BookmarkIcon />, "Saved", counts.saved)}
        </div>
        {threads.length > 0 && (
          <div className="nav thr">
            <h2>Working on</h2>
            {threads.map((t) => (
              <Link key={t.slug} href={`/problems/${t.slug}`} title={t.title} aria-current={path === `/problems/${t.slug}` ? "page" : undefined}>
                <Loader id={t.live[0] ?? 0} accent={t.live.length > 0} live={t.live.length > 0} />
                <span>{t.title}</span>
                {t.live.length > 0 && <em className="go" title="Your agents working now">{t.live.length}</em>}
              </Link>
            ))}
          </div>
        )}
        <div className="filters" role="group" aria-label="Filter problems">
          {groups.map((g) => (
            <section className={g.key === "check" ? "c" : ""} key={g.key}>
              <h2>{g.title}</h2>
              <div>
                {g.options.map((o) => (
                  <Link key={o.value} href={o.href} scroll={false} className={!o.count && !o.on ? "zero" : ""} aria-current={o.on ? "true" : undefined}>
                    {g.key !== "check" && <FilterIcon name={o.label} />}<span>{o.label}</span>{g.key !== "check" && <em>{o.count}</em>}
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="foot">
          <div className="acct">
            {username ? (
              <><span className="mono" aria-hidden="true">{username.slice(0, 2).toUpperCase()}</span><span className="un">{username}</span><form action={logOut}><button>Log out</button></form></>
            ) : (
              <Link className="btn line" href={`/login?next=${encodeURIComponent(path)}`}>Log in</Link>
            )}
            <button className="ib" aria-label="Switch between light and dark" title="Light or dark" onClick={toggleTheme}><SunIcon /></button>
          </div>
        </div>
      </nav>
      <div id="scrim" onClick={() => menu(false)} />
      <div className="col">
        <header id="top">
          <button className="ib mb" aria-label="Menu" onClick={() => menu(true)}><MenuIcon /></button>
          <div className="cr" id="crumb">{crumb}</div>
          <Search {...search} live={home} />
          <div className="ac">{actions}</div>
        </header>
        <main id="app">{children}</main>
      </div>
    </div>
  );
}

/** On the problems list it filters as you type. Elsewhere, Enter opens the list. */
function Search({ q, base, live }: { q: string; base: string; live: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      input.current?.focus();
      input.current?.select();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  // Follow "Clear filters" and the back button, but never overwrite someone who is typing.
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = q;
  }, [q]);
  useEffect(() => () => clearTimeout(timer.current), [base]);

  const go = () => {
    clearTimeout(timer.current);
    const text = input.current?.value.trim() ?? "";
    const to = text ? `${base}${base.includes("?") ? "&" : "?"}q=${encodeURIComponent(text)}` : base;
    if (live) router.replace(to, { scroll: false });
    else router.push(to);
  };
  return (
    <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); go(); }}>
      <SearchIcon />
      <input id="find" ref={input} type="search" defaultValue={q} maxLength={100} placeholder="Search problems" aria-label="Search problems" autoComplete="off" onChange={() => { if (live) { clearTimeout(timer.current); timer.current = setTimeout(go, 200); } }} />
      <kbd>⌘K</kbd>
    </form>
  );
}
