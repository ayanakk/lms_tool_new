import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // PDFs can be up to 5 MB, so allow a little more for the form data around the file.
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
    // Run Next.js's helper workers as threads inside the server, not as new Windows processes.
    // In dev, Next.js starts a new "static paths" worker for every new dynamic page (/courses/1, /analysis/...),
    // and on Windows a new process can fail to start (exit code 3221225794 = 0xC0000142), which broke those pages.
    workerThreads: true,
    // Our pages are different for every logged-in user, so skip the dev-only "instant navigation" warnings.
    instantInsights: { validationLevel: "manual-warning" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
