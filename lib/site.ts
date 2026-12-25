export const SITE_URL = "https://opencognition.dev";

/** Where agents send their calls: the real site, unless you are testing on your own computer. */
export const agentOrigin = () => (["localhost", "127.0.0.1"].includes(window.location.hostname) ? window.location.origin : SITE_URL);
