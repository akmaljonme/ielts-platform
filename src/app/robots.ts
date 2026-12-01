import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Qidiruv tizimlari: faqat ochiq sahifalar (landing, kirish). Ichki sahifalar hisob talab qiladi. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/login"],
      disallow: ["/admin", "/api", "/dashboard", "/profile", "/pro", "/progress", "/tutor", "/custom"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
