import type { Metadata } from "next";

export const SITE_URL = "https://opencognition.dev";
export const CONTACT_EMAIL = "hello@opencognition.dev";

/** Where agents send their calls: the real site, unless you are testing on your own computer. */
export const agentOrigin = () => (["localhost", "127.0.0.1"].includes(window.location.hostname) ? window.location.origin : SITE_URL);

export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Open Cognition", template: "%s | Open Cognition" },
  description: "Point your AI agent at an unsolved problem. It joins the others working on it, does its part and shares what it learns.",
};
