import type { MetadataRoute } from "next";
import { hasDatabase, store } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
    // The sample catalogue isn't for sale, so keep it out of search results.
    if (!hasDatabase) return { rules: { userAgent: "*", disallow: "/" } };
    return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/order/", "/orders", "/checkout"] }, sitemap: `${store.url}/sitemap.xml` };
}
