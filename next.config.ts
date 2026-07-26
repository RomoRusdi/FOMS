import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the tracing root to this project (a stray lockfile exists in the home dir).
  outputFileTracingRoot: path.join(__dirname),
  experimental: {
    // Keep visited pages in the client Router Cache so navigating back to a
    // recently-opened page is instant (SPA feel), instead of re-fetching.
    // Mutations still call router.refresh()/revalidatePath to stay fresh.
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
};

export default nextConfig;
