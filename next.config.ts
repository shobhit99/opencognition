import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // The page was renamed.
  redirects: async () => [{ source: "/problems/indus-seals", destination: "/problems/indus-script", permanent: false }],
  devIndicators: false, // the badge sat on top of the account name. Errors still show.
};

export default nextConfig;
