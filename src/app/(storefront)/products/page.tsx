import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { store } from "@/lib/config";
import { filterProducts, getCategories, getProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/storefront/ProductCard";
import { ShopFilters } from "@/components/storefront/ShopFilters";

export const metadata: Metadata = { title: "Shop", alternates: { canonical: "/products" } };

type Search = Record<string, string | string[] | undefined>;

export default async function ProductsPage({ searchParams }: { searchParams: Search }) {
    const one = (k: string) => (typeof searchParams[k] === "string" ? (searchParams[k] as string) : undefined);
    const filters = { q: one("q"), category: one("category"), type: store.showDownloads ? one("type") : undefined, sale: one("sale"), sort: one("sort") };
    const all = await getProducts();
    const found = filterProducts(all, filters);

    const title = filters.q ? `“${filters.q}”`
        : filters.category ?? (filters.sale ? "Reduced" : filters.type === "digital" ? "Downloads" : filters.type === "physical" ? "To your door" : "Everything");

    return (
        <div className="container pb-20 pt-8 md:pt-12">
            <div className="mb-6 flex items-baseline justify-between gap-4">
                <h1 className="break-words text-4xl md:text-6xl">{title}</h1>
                <p className="shrink-0 text-sub" role="status">{found.length} {found.length === 1 ? "item" : "items"}</p>
            </div>
            <Suspense><ShopFilters categories={getCategories(all).map((c) => c.name)} /></Suspense>
            <div className="mt-8">
                {found.length ? <ProductGrid products={found} priority={4} /> : (
                    <div className="py-16">
                        <h2 className="text-2xl">Nothing matches that.</h2>
                        <p className="mb-6 mt-2 text-sub">Try a shorter word, or clear the filters.</p>
                        <Link href="/products" className="btn-primary">See everything</Link>
                    </div>
                )}
            </div>
        </div>
    );
}
