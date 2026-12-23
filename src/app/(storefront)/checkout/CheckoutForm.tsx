"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { cartTotal, lineKey, useCart } from "@/store/cart";
import { NIGERIAN_STATES } from "@/lib/config";
import { deliveryCost, itemTitle } from "@/lib/pricing";
import { useShop } from "@/components/storefront/ShopContext";
import { formatCurrency } from "@/lib/utils";

export interface Details { email: string; phone: string; name: string; street: string; city: string; state: string }

export function CheckoutForm({ known }: { known: Details | null }) {
    const items = useCart((s) => s.items);
    const applyStock = useCart((s) => s.applyStock);
    const subtotal = useCart(cartTotal);
    const [ready, setReady] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setReady(true);
        // Coming back from Paystack with the back button restores the page as it was left.
        const reset = (e: PageTransitionEvent) => { if (e.persisted) setSending(false); };
        window.addEventListener("pageshow", reset);
        return () => window.removeEventListener("pageshow", reset);
    }, []);

    const ships = items.some((i) => i.product_type === "physical");
    const shop = useShop();
    const delivery = deliveryCost(subtotal, ships, shop);

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        setSending(true);
        setError("");
        try {
            const res = await fetch("/api/checkout", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity, option: i.option })),
                    email: f.email, phone: f.phone, name: f.name,
                    address: ships ? { street: f.street, city: f.city, state: f.state } : null,
                }),
            });
            const data = await res.json();
            if (res.ok) return window.location.assign(data.url);
            if (data.problems) applyStock(data.problems);
            setError(data.message);
        } catch {
            setError("We couldn't connect. Check your internet and try again; you have not been charged.");
        }
        setSending(false);
    }

    if (!ready) return (
        <div className="container min-h-[70vh] pt-8 md:pt-12">
            <h1 className="text-4xl md:text-5xl">Checkout</h1>
            <p className="mt-3 text-sub">Getting your bag…</p>
        </div>
    );
    if (!items.length) return (
        <div className="container min-h-[60vh] pt-16">
            <h1 className="text-4xl md:text-6xl">Your bag is empty.</h1>
            {error && <p role="alert" className="mt-4 text-lg">{error}</p>}
            <Link href="/products" className="btn-primary mt-7">Browse the shop</Link>
        </div>
    );

    return (
        <div className="lg:bg-[linear-gradient(90deg,#fff_56%,theme(colors.mist)_56%)]">
            <div className="container grid pt-8 md:pt-12 lg:grid-cols-[56%_44%] lg:px-0 xl:px-12">
                <form id="checkout" onSubmit={submit} className="order-2 pb-16 pt-8 lg:order-1 lg:px-8 lg:pt-0 xl:pl-0 xl:pr-16">
                    <h1 className="text-4xl md:text-5xl">Checkout</h1>
                    {!known && <p className="mt-3 text-sub">Checking out as a guest. <Link href="/login?next=/checkout" className="link text-ink">Log in instead</Link></p>}

                    <fieldset className="mt-8 space-y-4">
                        <legend className="mb-4 text-xl font-semibold tracking-tight">Your details</legend>
                        <Field label="Full name" name="name" autoComplete="name" defaultValue={known?.name} />
                        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={known?.email} hint="Your receipt goes here." />
                        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" defaultValue={known?.phone} pattern="\+?[\d\s\-]{10,17}" title="A phone number such as 0801 234 5678" placeholder="0801 234 5678" hint={ships ? "So the rider can reach you." : undefined} />
                    </fieldset>
                    {ships && (
                        <fieldset className="mt-10 space-y-4">
                            <legend className="mb-4 text-xl font-semibold tracking-tight">Where to deliver</legend>
                            <Field label="Street address" name="street" autoComplete="street-address" defaultValue={known?.street} hint="Add a landmark if it helps." />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Town or city" name="city" autoComplete="address-level2" defaultValue={known?.city} />
                                <div>
                                    <label className="label" htmlFor="state">State</label>
                                    <select id="state" name="state" required autoComplete="address-level1" defaultValue={known?.state ?? ""} className="field">
                                        <option value="" disabled>Choose a state</option>
                                        {NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                            {shop.deliveryTime && <p className="text-sub">{shop.deliveryTime}</p>}
                        </fieldset>
                    )}
                    {error && <p role="alert" className="mt-8 rounded-md border border-destructive p-4 text-destructive">{error}</p>}
                    <button className="btn-primary mt-8 min-h-14 w-full text-lg" disabled={sending}>
                        {sending ? "Opening Paystack…" : `Pay ${formatCurrency(subtotal + delivery)}`}
                    </button>
                    <p className="mt-4 flex items-start gap-2 text-[15px] text-sub"><Lock className="mt-0.5 size-4 shrink-0" />You choose card, transfer or USSD on Paystack&apos;s secure page next.</p>
                </form>

                <aside className="order-1 rounded-md bg-mist p-4 lg:order-2 lg:bg-transparent lg:px-10 lg:pb-16 lg:pt-0" aria-label="Order summary">
                    <ul className="divide-y">
                        {items.map((i) => (
                            <li key={lineKey(i)} className="flex items-center gap-4 py-3">
                                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-sm bg-white">{i.image_url && <Image src={i.image_url} alt="" fill sizes="56px" className="object-cover" />}</div>
                                <p className="min-w-0 flex-1 leading-snug">{itemTitle(i)}{i.quantity > 1 && <span className="text-sub"> × {i.quantity}</span>}</p>
                                <span >{formatCurrency(i.price * i.quantity)}</span>
                            </li>
                        ))}
                    </ul>
                    <dl className="space-y-1.5 border-t pt-4">
                        <div className="flex justify-between text-sub"><dt>Items</dt><dd >{formatCurrency(subtotal)}</dd></div>
                        <div className="flex justify-between text-sub"><dt>Delivery</dt><dd >{!ships ? "Nothing to ship" : delivery ? formatCurrency(delivery) : "Free"}</dd></div>
                        <div className="flex items-baseline justify-between pt-2 font-semibold"><dt>Total</dt><dd className="text-2xl tracking-tight">{formatCurrency(subtotal + delivery)}</dd></div>
                    </dl>
                </aside>
            </div>
        </div>
    );
}

function Field({ label, hint, name, ...props }: { label: string; hint?: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div>
            <label className="label" htmlFor={name}>{label}</label>
            <input id={name} name={name} required className="field" aria-describedby={hint ? `${name}-hint` : undefined} {...props} />
            {hint && <p id={`${name}-hint`} className="mt-1.5 text-sm text-sub">{hint}</p>}
        </div>
    );
}
