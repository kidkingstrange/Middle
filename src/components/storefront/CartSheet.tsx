"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cartTotal, lineKey, useCart } from "@/store/cart";
import { deliveryCost } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { useShop } from "./ShopContext";
import { QuantityStepper } from "./QuantityStepper";

export function CartSheet() {
    const { items, open, setOpen, remove, setQuantity } = useCart();
    const subtotal = useCart(cartTotal);
    const pathname = usePathname();
    useEffect(() => setOpen(false), [pathname, setOpen]);

    const shop = useShop();
    const ships = items.some((i) => i.product_type === "physical");
    const delivery = deliveryCost(subtotal, ships, shop);
    const toFree = ships && delivery > 0 && shop.freeDeliveryOver ? shop.freeDeliveryOver - subtotal : 0;
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
                <SheetHeader className="space-y-0 border-b px-5 py-5 text-left">
                    <SheetTitle className="text-xl">Your bag</SheetTitle>
                    <SheetDescription className="sr-only">Review items before checkout</SheetDescription>
                </SheetHeader>
                {items.length === 0 ? (
                    <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5">
                        <p className="text-2xl font-semibold tracking-tight">Nothing in here yet.</p>
                        <Link href="/products" onClick={() => setOpen(false)} className="btn-primary">Browse the shop</Link>
                    </div>
                ) : (
                    <>
                        <ul className="flex-1 divide-y overflow-y-auto px-5">
                            {items.map((i) => (
                                <li key={lineKey(i)} className="flex gap-4 py-5">
                                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-mist">
                                        {i.image_url && <Image src={i.image_url} alt="" fill sizes="80px" className="object-cover" />}
                                    </div>
                                    <div className="flex min-w-0 flex-1 flex-col">
                                        <div className="flex justify-between gap-3">
                                            <span><Link href={`/products/${i.slug}`} className="font-medium leading-snug hover:underline">{i.name}</Link>{i.option && <span className="block text-sm text-sub">{i.option}</span>}</span>
                                            <span >{formatCurrency(i.price * i.quantity)}</span>
                                        </div>
                                        <div className="mt-auto flex items-center justify-between pt-2">
                                            {i.product_type === "physical"
                                                ? <QuantityStepper value={i.quantity} max={i.stock_quantity} onChange={(n) => setQuantity(lineKey(i), n)} label={i.name} />
                                                : <span className="text-sm text-sub">Instant download</span>}
                                            <button type="button" onClick={() => remove(lineKey(i))} className="link min-h-11 text-sm text-sub" aria-label={`Remove ${i.name}`}>Remove</button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <div className="space-y-2 border-t px-5 pb-6 pt-4">
                            {toFree > 0 && <p className="rounded-md bg-lilac/60 px-3 py-2.5 text-[15px] text-plum">Spend {formatCurrency(toFree)} more and delivery is free.</p>}
                            <p className="flex justify-between text-sm text-sub"><span>Delivery</span><span>{!ships ? "Nothing to ship" : delivery ? formatCurrency(delivery) : "Free"}</span></p>
                            <p className="flex justify-between text-lg font-semibold"><span>Total</span><span>{formatCurrency(subtotal + delivery)}</span></p>
                            <Link href="/checkout" className="btn-primary !mt-4 w-full">Check out</Link>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
