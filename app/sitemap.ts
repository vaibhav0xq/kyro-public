import type { MetadataRoute } from "next";
import { publicAppUrl } from "@/lib/links";

/* Static marketing and product surfaces only. Public profiles are excluded on
   purpose: they are discoverable through /directory, and enumerating them here
   would couple the sitemap to a database read. */
const PUBLIC_PATHS = ["/", "/developers", "/pricing", "/directory", "/check"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_PATHS.map((path) => ({
    url: publicAppUrl(path),
    lastModified,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.8
  }));
}
