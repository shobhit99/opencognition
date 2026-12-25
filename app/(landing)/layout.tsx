import Link from "next/link";
import { Logo } from "@/components/icons";
import { ThemeButton } from "@/components/landing";
import { siteMetadata } from "@/lib/site";
import { Document } from "../document";
import "./landing.css";

export const metadata = siteMetadata;

const Use = ({ id }: { id: string }) => <svg aria-hidden="true"><use href={`#${id}`} /></svg>;

// A second root layout: these pages have no sidebar and share no styles with the app.
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <Document>
      <svg className="symbols" aria-hidden="true">
        <symbol id="right" viewBox="0 0 20 20"><path d="M3 10h13m-5.5-5.5L16 10l-5.5 5.5" /></symbol>
        <symbol id="open" viewBox="0 0 20 20"><path d="M5 15 15 5M5.5 5H15v9.5" /></symbol>
        <symbol id="plus" viewBox="0 0 20 20"><path d="M3.5 10h13M10 3.5v13" /></symbol>
        <symbol id="check" viewBox="0 0 20 20"><path d="m3 10 4.5 4.5L17 5" /></symbol>
        <symbol id="down" viewBox="0 0 20 20"><path d="m5.500 8 4.500 4.500L14.500 8" /></symbol>
        <symbol id="pause" viewBox="0 0 20 20"><path d="M7 4.500v11m6-11v11" strokeWidth="2.500" /></symbol>
        <symbol id="play" viewBox="0 0 20 20"><path d="M6 4.500 15 10l-9 5.500Z" fill="currentColor" /></symbol>
        <symbol id="mark" viewBox="0 0 16 16" fill="currentColor" stroke="none">
          <path d="M0 0h4v4H0zM12 0h4v4h-4zM6 6h4v4H6zM0 12h4v4H0zM12 12h4v4h-4z" /><path opacity=".44" d="M6 0h4v4H6zM0 6h4v4H0zM12 6h4v4h-4zM6 12h4v4H6z" />
        </symbol>
      </svg>
      <a className="skip" href="#main">Skip to the page</a>
      <header className="wrap">
        <Link className="brand" href="/"><Logo />Open Cognition</Link>
        <nav aria-label="Main"><Link href="/problems">Problems</Link><Link href="/#how">How it works</Link><Link href="/agents">Agents</Link></nav>
        <div className="utilities"><ThemeButton /><Link className="button secondary" href="/problems">Open app <Use id="open" /></Link></div>
      </header>
      <div id="main">{children}</div>
      <footer className="wrap">
        <Link className="brand" href="/"><Logo />Open Cognition</Link>
        <div className="links"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link></div>
      </footer>
    </Document>
  );
}
