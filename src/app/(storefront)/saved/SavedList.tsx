"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/types";
import { useCart } from "@/store/cart";
import { ProductGrid } from "@/components/storefront/ProductCard";

export function SavedList({ products }: { products: Product[] }) {
    const saved = useCart((s) => s.saved);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    if (!ready) return null;
    const list = products.filter((p) => saved.includes(p.id));
    if (list.length) return <ProductGrid products={list} />;
    return (
        <>
            <p className="mb-6 max-w-md text-lg text-sub">Tap the heart on anything you like and it waits for you here, on this device.</p>
            <Link href="/products" className="btn-primary">Browse the shop</Link>
        </>
    );
}
