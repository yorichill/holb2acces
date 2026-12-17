import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Toutes les pages dépendent de l'utilisateur connecté : rendu dynamique classique.
  cacheComponents: false,
  partialPrefetching: false,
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
