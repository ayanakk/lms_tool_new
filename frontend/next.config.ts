import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // PDFs can be up to 5 MB, so allow a little more for the form data around the file.
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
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
