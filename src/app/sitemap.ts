import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { store } from "@/lib/config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [products, settings] = await Promise.all([getProducts(), getSettings()]);
    return [...["", "/products", "/help", "/privacy", ...(settings.returnsPolicy ? ["/returns"] : [])], ...products.map((p) => `/products/${p.slug}`)].map((path) => ({ url: store.url + path }));
}
