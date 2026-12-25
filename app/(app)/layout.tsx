import { Document } from "../document";
import { siteMetadata } from "@/lib/site";
import "./app.css";

export const metadata = siteMetadata;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <Document>{children}</Document>;
}
