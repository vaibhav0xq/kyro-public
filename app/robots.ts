import type { MetadataRoute } from "next";
import { ARC_PUBLIC_APP_URL } from "@/lib/links";

/* Crawler policy for the public site. API routes are excluded so bots do not
   burn the anonymous rate budget on decision endpoints; signed-in surfaces
   (dashboard, own-profile resolver, business portal) and the post-claim
   interstitial are excluded because they have no public content. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/profile/me", "/business/", "/identity-created"]
      }
    ],
    sitemap: `${ARC_PUBLIC_APP_URL}/sitemap.xml`,
    host: ARC_PUBLIC_APP_URL
  };
}
