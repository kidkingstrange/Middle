"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { cartCount, useCart } from "@/store/cart";
import { hasDatabase, store } from "@/lib/config";
import { CartSheet } from "./CartSheet";

const LINKS = [
    { name: "Shop all", href: "/products" },
    ...(store.showDownloads ? [{ name: "Downloads", href: "/products?type=digital" }] : []),
    { name: "Reduced", href: "/products?sale=1" },
    { name: "Help", href: "/help" },
];
const icon = "relative flex size-11 items-center justify-center rounded-md hover:bg-mist";

export function Navbar() {
    const [panel, setPanel] = useState<"menu" | "search" | null>(null);
    const [ready, setReady] = useState(false);
    const count = useCart(cartCount);
    const setOpen = useCart((s) => s.setOpen);
    const pathname = usePathname();
    const router = useRouter();
    const input = useRef<HTMLInputElement>(null);

    useEffect(() => setReady(true), []);
    useEffect(() => setPanel(null), [pathname]);
    useEffect(() => { if (panel === "search") input.current?.focus(); }, [panel]);

    function search(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
        router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
        setPanel(null);
    }
    const toggle = (p: "menu" | "search") => setPanel((now) => (now === p ? null : p));

    return (
        <>
            {!hasDatabase && <p className="bg-lilac px-4 py-2 text-center text-sm text-plum">Preview with sample products. Orders are not open yet.</p>}
            <header className="sticky top-0 z-40 border-b bg-white" onKeyDown={(e) => e.key === "Escape" && setPanel(null)}>
                <nav className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center" aria-label="Main">
                    <div className="-ml-3 flex items-center">
                        <button type="button" className={`${icon} lg:hidden`} onClick={() => toggle("menu")} aria-expanded={panel === "menu"} aria-label="Menu">
                            {panel === "menu" ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                        <div className="hidden lg:flex">
                            {LINKS.map((l) => <Link key={l.href} href={l.href} className="flex h-11 items-center rounded-md px-3 text-[15px] hover:bg-mist">{l.name}</Link>)}
                        </div>
                    </div>
                    <Link href="/" className="text-plum" aria-label="Middle, home"><Logo /></Link>
                    <div className="-mr-3 flex justify-end">
                        <button type="button" className={icon} onClick={() => toggle("search")} aria-expanded={panel === "search"} aria-label="Search"><Search className="size-5" /></button>
                        <Link href="/saved" className={`${icon} max-sm:hidden`} aria-label="Saved items"><Heart className="size-5" /></Link>
                        <Link href="/orders" className={`${icon} max-sm:hidden`} aria-label="Your orders"><User className="size-5" /></Link>
                        <button type="button" className={icon} onClick={() => setOpen(true)} aria-label={`Bag, ${ready ? count : 0} items`}>
                            <ShoppingBag className="size-5" />
                            {ready && count > 0 && <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-plum px-1 text-xs font-medium text-white">{count}</span>}
                        </button>
                    </div>
                </nav>
                {panel && (
                    <div className="absolute inset-x-0 top-full border-b bg-white">
                        <div className="container py-4">
                            {panel === "search" ? (
                                <form onSubmit={search} role="search" className="mx-auto flex max-w-2xl gap-2">
                                    <input ref={input} name="q" type="search" aria-label="Search products" placeholder="What are you looking for?" className="field" />
                                    <button className="btn-primary">Search</button>
                                </form>
                            ) : (
                                <ul className="text-xl font-medium">
                                    {[...LINKS, { name: "Saved items", href: "/saved" }, { name: "Your orders", href: "/orders" }].map((l) => (
                                        <li key={l.href}><Link href={l.href} onClick={() => setPanel(null)} className="flex min-h-12 items-center">{l.name}</Link></li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
            </header>
            <CartSheet />
        </>
    );
}
