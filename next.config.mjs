/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cache Components + Partial Prefetching (recommandés à partir de Next.js 16.4)
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Optimiseur d'images memory-safe (Next.js 16.5). Peut être ignoré
    // si la plateforme fournit déjà l'optimisation d'images.
    imgOptSafeMode: true,
  },
  images: {
    // Images catalogue hébergées sur Unsplash (données de démo)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
