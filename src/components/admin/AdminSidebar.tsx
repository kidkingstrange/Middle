"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, Users, Mail, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Products", href: "/admin/products", icon: Package },
    { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
    { name: "Customers", href: "/admin/customers", icon: Users },
    { name: "Campaigns", href: "/admin/emails", icon: Mail },
];

function SidebarNav() {
    const pathname = usePathname();

    return (
        <nav className="flex flex-col gap-2 p-4">
            <Link href="/" className="mb-8 px-2 flex items-center group">
                <h2 className="text-2xl font-brand font-bold text-primary tracking-tight transition-transform duration-300 group-hover:scale-105">
                    middle<span className="text-accent">.</span>
                </h2>
            </Link>

            {navItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all ${isActive
                                ? "bg-primary text-white font-medium shadow-md shadow-primary/20"
                                : "text-neutral-700 hover:bg-primary-faint hover:text-primary-dark"
                            }`}
                    >
                        <Icon className="h-4 w-4" />
                        {item.name}
                    </Link>
                );
            })}
        </nav>
    );
}

export function AdminSidebar() {
    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden w-64 flex-col border-r border-primary/10 bg-white md:flex h-screen sticky top-0">
                <SidebarNav />
            </aside>

            {/* Mobile Sidebar */}
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="shrink-0 md:hidden absolute top-4 left-4 z-50 bg-white border-primary/20">
                        <Menu className="h-5 w-5 text-primary" />
                        <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                    <SidebarNav />
                </SheetContent>
            </Sheet>
        </>
    );
}
