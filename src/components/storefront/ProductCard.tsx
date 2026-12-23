"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Plus } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/store/cart";
import { store } from "@/lib/config";
import { isSoldOut, saving } from "@/lib/pricing";
import { cn, formatCurrency } from "@/lib/utils";
import { Price } from "./Price";

export function SaveButton({ product, className }: { product: Product; className?: string }) {
    const saved = useCart((s) => s.saved.includes(product.id));
    const toggle = useCart((s) => s.toggleSaved);
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    const on = ready && saved;
    return (
        <button type="button" onClick={() => toggle(product.id)} aria-pressed={on} aria-label={`Save ${product.name}`}
            className={cn("flex size-11 items-center justify-center rounded-full bg-white text-ink transition-colors hover:text-ember", className)}>
            <Heart className={cn("size-5", on && "fill-ember text-ember")} strokeWidth={1.75} />
        </button>
    );
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
    const { add, setOpen } = useCart();
    const soldOut = isSoldOut(product);
    const left = product.stock_quantity;
    const note = soldOut ? "Sold out"
        : saving(product) ? `Save ${formatCurrency(saving(product))}`
        : product.product_type === "digital" ? "Instant download"
        : product.options.length ? `${product.options.filter((o) => o.stock > 0).map((o) => o.name).join(", ")}`
        : left <= store.lowStock ? `Only ${left} left` : null;

    return (
        <article className="group relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-mist">
                {product.images[0] && (
                    <Image src={product.images[0]} alt="" fill priority={priority} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        className={cn("object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]", soldOut && "opacity-50")} />
                )}
            </div>
            <div className="mt-3 text-[15px] leading-snug md:text-base">
                <h3 className="font-medium tracking-normal">
                    {/* The link covers the card; the two buttons sit above it. */}
                    <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">{product.name}</Link>
                </h3>
                <Price price={product.price} compareAt={product.compare_at_price} className="mt-1" />
                {note && <p className="mt-0.5 text-sm text-sub">{note}</p>}
            </div>
            <SaveButton product={product} className="absolute right-2 top-2" />
            {!soldOut && !product.options.length && (
                <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5]">
                    <button type="button" onClick={() => { add(product); setOpen(true); }} aria-label={`Add ${product.name} to bag`}
                        className="pointer-events-auto absolute bottom-2 right-2 flex size-11 items-center justify-center rounded-full bg-plum text-white transition-colors hover:bg-plum-deep">
                        <Plus className="size-5" />
                    </button>
                </div>
            )}
        </article>
    );
}

/** `row` is for shelves: three items share the full width and leave no gap. */
export function ProductGrid({ products, priority = 0, row = false }: { products: Product[]; priority?: number; row?: boolean }) {
    return (
        <div className={cn("grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 md:gap-x-6 md:gap-y-12", !(row && products.length === 3) && "lg:grid-cols-4", row && products.length === 4 && "sm:max-lg:grid-cols-2")}>
            {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < priority} />)}
        </div>
    );
}
