import { createClient } from "@supabase/supabase-js";
import type { Product, Review } from "@/types";
import { db, hasDatabase } from "./config";
import { isReduced, saving } from "./pricing";
import demo from "./demo-products.json";

const COLUMNS = "id,name,slug,description,price,compare_at_price,product_type,category,tags,images,stock_quantity,options,option_label,is_active,created_at";

const samples: (typeof demo[number] & { options?: Product["options"] })[] = demo;
const demoProducts: Product[] = samples.map((p, i) => ({
    ...p,
    id: `demo-${p.slug}`,
    product_type: p.product_type as Product["product_type"],
    options: p.options ?? [],
    option_label: "Size",
    is_active: true,
    created_at: new Date(Date.UTC(2026, 0, 31 - i)).toISOString(),
}));

/** Kept for a minute and shared between visitors; saving anything in the admin clears it at once. */
export const cachedFetch: typeof fetch = (url, init) => fetch(url, { ...init, next: { revalidate: 60, tags: ["shop"] } });

const reader = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    db,
    auth: { persistSession: false }, // no cookies, so pages can be cached
    global: { fetch: cachedFetch },
});

/** Every product on sale, newest first. Throws if the database fails, so an outage never looks like an empty shop. */
export async function getProducts(): Promise<Product[]> {
    if (!hasDatabase) return demoProducts;
    const { data, error } = await reader()
        .from("products")
        .select(COLUMNS)
        .eq("is_active", true)
        .order("created_at", { ascending: false });
    if (error) throw new Error(`Could not load products: ${error.message}`);
    return data.map((p) => ({
        ...p,
        price: Number(p.price),
        compare_at_price: p.compare_at_price === null ? null : Number(p.compare_at_price),
        tags: p.tags ?? [],
        images: p.images ?? [],
        options: p.options ?? [],
    })) as Product[];
}

/** Newest first. Every one was written by someone whose order arrived. */
export async function getReviews(productId: string): Promise<Review[]> {
    if (!hasDatabase) return [];
    const { data, error } = await reader().from("reviews").select("id,product_id,name,rating,body,hidden,created_at")
        .eq("product_id", productId).eq("hidden", false).order("created_at", { ascending: false });
    if (error) throw new Error(`Could not load reviews: ${error.message}`);
    return data as Review[];
}

export function getCategories(products: Product[]) {
    const map = new Map<string, Product[]>();
    for (const p of products) if (p.category) map.set(p.category, [...(map.get(p.category) ?? []), p]);
    return Array.from(map, ([name, items]) => ({ name, count: items.length, image: items.find((p) => p.images[0])?.images[0] ?? null }))
        .sort((a, b) => b.count - a.count);
}

export interface Filters { q?: string; category?: string; type?: string; sale?: string; sort?: string }

export function filterProducts(products: Product[], f: Filters) {
    const words = (f.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const list = products.filter((p) => {
        const text = `${p.name} ${p.description ?? ""} ${p.category ?? ""} ${p.tags.join(" ")}`.toLowerCase();
        return words.every((w) => text.includes(w))
            && (!f.category || p.category === f.category)
            && (!f.type || p.product_type === f.type)
            && (!f.sale || isReduced(p));
    });
    if (f.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (f.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (f.sort === "saving") list.sort((a, b) => saving(b) - saving(a));
    return list;
}
