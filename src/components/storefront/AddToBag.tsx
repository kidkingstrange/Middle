"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/types";
import { useCart } from "@/store/cart";
import { store } from "@/lib/config";
import { isSoldOut, stockOf } from "@/lib/pricing";
import { cn, formatCurrency } from "@/lib/utils";
import { QuantityStepper } from "./QuantityStepper";

/** `simple` is one button; the full version adds sizes, quantity, buy now and a bar that follows on phones. */
export function AddToBag({ product, simple = false }: { product: Product; simple?: boolean }) {
    const { add, setOpen } = useCart();
    const router = useRouter();
    const [option, setOption] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [nudge, setNudge] = useState(false);
    const [away, setAway] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const label = product.option_label.toLowerCase();

    useEffect(() => {
        if (simple || !box.current) return;
        const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting && e.boundingClientRect.top < 0));
        io.observe(box.current);
        return () => io.disconnect();
    }, [simple]);

    if (simple) return product.options.length
        ? <Link href={`/products/${product.slug}`} className="btn-primary mt-5 self-start">Choose a {label}</Link>
        : <button type="button" onClick={() => { add(product); setOpen(true); }} className="btn-primary mt-5 self-start">Add to bag</button>;
    if (isSoldOut(product)) return <p className="rounded-md bg-mist px-5 py-4 font-medium">Sold out for now.</p>;

    const left = stockOf(product, option);
    /** False, with a pointer to the sizes, when one still has to be picked. */
    const put = () => {
        if (left === null) {
            setNudge(true);
            box.current?.scrollIntoView({ block: "center", behavior: "smooth" });
            box.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
            return false;
        }
        add(product, quantity, option);
        return true;
    };
    const addNow = () => { if (put()) { setOpen(true); setQuantity(1); } };

    return (
        <>
            <div ref={box} className="space-y-3">
                {product.options.length > 0 && (
                    <fieldset className="pb-3" aria-describedby={nudge ? "pick-one" : undefined}>
                        <legend className="mb-2.5 font-medium">{product.option_label}</legend>
                        <div className="flex flex-wrap gap-2">
                            {product.options.map((o) => (
                                <label key={o.name} className="relative">
                                    <input type="radio" name="option" value={o.name} disabled={o.stock <= 0} checked={option === o.name}
                                        onChange={() => { setOption(o.name); setNudge(false); setQuantity((n) => Math.min(n, o.stock)); }} className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
                                    <span className={cn("flex h-12 min-w-14 items-center justify-center rounded-md border border-input px-4 peer-checked:border-plum peer-checked:bg-plum peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum", o.stock <= 0 ? "bg-mist text-sub line-through" : "peer-hover:border-plum")}>
                                        {o.name}{o.stock <= 0 && <span className="sr-only"> (sold out)</span>}
                                    </span>
                                </label>
                            ))}
                        </div>
                        {nudge && <p id="pick-one" role="alert" className="mt-2.5 font-medium text-destructive">Choose a {label} first.</p>}
                    </fieldset>
                )}
                {product.product_type === "physical" && (
                    <div className="flex items-center gap-4 pb-2">
                        <QuantityStepper value={quantity} max={Math.min(left ?? product.stock_quantity, 99)} onChange={setQuantity} label={product.name} />
                        {left !== null && <span className="text-[15px] text-sub">{left <= store.lowStock ? `Only ${left} left` : "In stock"}</span>}
                    </div>
                )}
                <button type="button" onClick={addNow} className="btn-primary w-full">Add to bag</button>
                <button type="button" onClick={() => { if (put()) router.push("/checkout"); }} className="btn-outline w-full">Buy it now</button>
            </div>
            {away && (
                <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
                    <span className="min-w-0"><span className="line-clamp-1 text-sm">{product.name}{option && `, ${option}`}</span><b className="font-semibold">{formatCurrency(product.price)}</b></span>
                    <button type="button" onClick={addNow} className="btn-primary shrink-0">Add to bag</button>
                </div>
            )}
        </>
    );
}
