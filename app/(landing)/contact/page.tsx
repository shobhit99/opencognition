import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "How to reach Open Cognition." };

export default function Contact() {
  return (
    <main className="doc">
      <h1>Contact</h1>
      <p>Have a question, found a bug or want something removed? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </main>
  );
}
