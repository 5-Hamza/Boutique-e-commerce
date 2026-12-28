import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/compte", "/checkout", "/api"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
