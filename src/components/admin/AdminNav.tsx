"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

const LINKS = [["Today", "/admin"], ["Orders", "/admin/orders"], ["Products", "/admin/products"], ["Customers", "/admin/customers"], ["Reviews", "/admin/reviews"], ["Emails", "/admin/emails"], ["Settings", "/admin/settings"]];

export function AdminNav() {
    const path = usePathname();
    return (
        <aside className="on-dark bg-plum text-white lg:sticky lg:top-0 lg:h-screen">
            <div className="flex items-center justify-between px-4 pt-4 lg:block lg:px-5 lg:pt-7">
                <Link href="/admin" aria-label="Admin home"><Logo /></Link>
                <Link href="/" className="flex min-h-11 items-center text-[15px] text-lilac hover:text-white lg:hidden">View shop</Link>
            </div>
            <nav className="flex flex-wrap gap-x-1 px-1 pb-2 pt-1 lg:mt-7 lg:flex-col lg:flex-nowrap lg:gap-1 lg:px-3" aria-label="Admin">
                {LINKS.map(([name, href]) => {
                    const on = href === "/admin" ? path === href : path.startsWith(href);
                    return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("flex min-h-11 shrink-0 items-center rounded-md px-3", on ? "bg-white font-medium text-plum" : "text-lilac hover:text-white")}>{name}</Link>;
                })}
                <Link href="/" className="mt-6 hidden min-h-11 items-center px-3 text-lilac hover:text-white lg:flex">View shop</Link>
            </nav>
        </aside>
    );
}
