import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getAllProductSlugs } from "@/lib/catalog";
import { getAppUrl } from "@/lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const base = getAppUrl();
  const products = await getAllProductSlugs();

  return [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${base}/panier`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.3 },
    { url: `${base}/connexion`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
    ...products.map((p) => ({
      url: `${base}/produits/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
