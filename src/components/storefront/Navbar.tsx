'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Search, User, ShoppingBag, LogOut, Home } from "lucide-react";
import { CartSheet } from "./CartSheet";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cart";
import { formatCurrency } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { type User as SupabaseUser } from "@supabase/supabase-js";

const navigation = [
    { name: "Shop All", href: "/products" },
    { name: "Physical", href: "/products?type=physical" },
    { name: "Digital", href: "/products?type=digital" },
    { name: "Deals", href: "/products?sale=true" },
];

export function Navbar() {
    const pathname = usePathname();
    const [user, setUser] = useState<SupabaseUser | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const supabase = createClient();
    const router = useRouter();

    const getCartTotal = useCartStore((state) => state.getCartTotal);
    const getCartCount = useCartStore((state) => state.getCartCount);

    // Calculate cart totals client side
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const cartCount = mounted ? getCartCount() : 0;
    const cartTotal = mounted ? getCartTotal() : 0;

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                setUser(session.user);
                const { data: customerData } = await supabase
                    .from('customers')
                    .select('is_admin')
                    .eq('id', session.user.id)
                    .single();
                if (customerData?.is_admin) {
                    setIsAdmin(true);
                }
            }
        };
        checkUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null);
            if (!session) setIsAdmin(false);
        });

        return () => subscription.unsubscribe();
    }, [supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/');
        router.refresh();
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/products?q=${encodeURIComponent(searchQuery)}`);
            setIsSearchOpen(false);
            setSearchQuery("");
        }
    };

    return (
        <>
            {/* Top Desktop & Mobile Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border-light bg-bg/95 backdrop-blur h-16">
                <nav className="max-w-7xl mx-auto px-4 md:px-6 h-full flex items-center justify-between" aria-label="Global">

                    {/* Left: Logo */}
                    <div className="flex shrink-0">
                        <Link href="/" className="flex items-center group interactive">
                            <span className="font-brand font-bold text-xl text-primary tracking-tight">middle<span className="text-accent">.</span></span>
                        </Link>
                    </div>

                    {/* Center: Desktop Navigation */}
                    <div className="hidden md:flex flex-1 justify-center gap-x-8">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href.split('?')[0] &&
                                (pathname !== '/products' ||
                                    (item.href === '/products' && typeof window !== 'undefined' && !window.location.search) ||
                                    (typeof window !== 'undefined' && window.location.search.includes(item.href.split('?')[1] || 'xxx')));

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        "text-sm font-medium interactive py-5 relative",
                                        isActive
                                            ? "text-primary border-b-2 border-primary"
                                            : "text-text-body hover:text-primary border-b-2 border-transparent"
                                    )}
                                >
                                    {item.name}
                                </Link>
                            )
                        })}
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center justify-end gap-4 shrink-0">
                        {/* Expandable Search */}
                        <div className="hidden md:flex items-center">
                            {isSearchOpen ? (
                                <form onSubmit={handleSearch} className="flex items-center">
                                    <input
                                        type="text"
                                        autoFocus
                                        placeholder="Search products..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onBlur={() => !searchQuery && setIsSearchOpen(false)}
                                        className="h-9 px-3 text-sm bg-bg-alt border border-border-light focus:border-border-focus outline-none rounded-l-md w-48 transition-all"
                                    />
                                    <button type="submit" className="h-9 px-3 bg-primary text-white rounded-r-md interactive hover:bg-primary-dark">
                                        <Search className="w-4 h-4" />
                                    </button>
                                </form>
                            ) : (
                                <button
                                    onClick={() => setIsSearchOpen(true)}
                                    className="p-2 text-text-body hover:text-primary interactive rounded-md"
                                    aria-label="Search"
                                >
                                    <Search className="h-5 w-5" />
                                </button>
                            )}
                        </div>

                        {/* Mobile Search Icon (Links to products page generally or opens a full overlay in future) */}
                        <button
                            className="md:hidden p-2 text-text-body hover:text-primary interactive rounded-md"
                            onClick={() => router.push('/products')}
                            aria-label="Search"
                        >
                            <Search className="h-5 w-5" />
                        </button>

                        {/* Desktop Account Dropdown */}
                        <div className="hidden md:block">
                            {user ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="p-2 text-text-body hover:text-primary interactive rounded-md flex items-center gap-2">
                                            <User className="h-5 w-5" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56 bg-bg-card border border-border-light rounded-xl shadow-lg mt-2 p-1">
                                        <DropdownMenuLabel className="font-bold text-text-primary px-3 py-2">My Account</DropdownMenuLabel>
                                        <DropdownMenuSeparator className="bg-border-light" />
                                        <DropdownMenuItem asChild className="cursor-pointer px-3 py-2 text-sm text-text-body hover:bg-bg-alt hover:text-primary rounded-md interactive">
                                            <Link href="/orders">Order History</Link>
                                        </DropdownMenuItem>
                                        {isAdmin && (
                                            <DropdownMenuItem asChild className="cursor-pointer px-3 py-2 text-sm text-primary-dark font-medium hover:bg-primary-faint rounded-md interactive">
                                                <Link href="/admin">Admin Dashboard</Link>
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuSeparator className="bg-border-light" />
                                        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer px-3 py-2 text-sm text-status-error hover:bg-status-error/10 rounded-md interactive">
                                            <LogOut className="mr-2 h-4 w-4" />
                                            <span>Log out</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <Link href="/login" className="p-2 text-text-body hover:text-primary interactive rounded-md block">
                                    <User className="h-5 w-5" />
                                </Link>
                            )}
                        </div>

                        {/* Desktop Cart */}
                        <div className="hidden md:block">
                            <CartSheet>
                                <button className="p-2 text-text-body hover:text-primary interactive rounded-md relative flex items-center">
                                    <ShoppingBag className="h-5 w-5" />
                                    {mounted && cartCount > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                                            {cartCount}
                                        </span>
                                    )}
                                </button>
                            </CartSheet>
                        </div>
                    </div>
                </nav>
            </header>

            {/* Mobile Sticky Cart Bar (Only shows when items are in cart) */}
            {mounted && cartCount > 0 && (
                <div className="md:hidden fixed bottom-16 left-0 w-full z-40 bg-white border-t border-border-light shadow-[0_-4px_12px_rgba(0,0,0,0.05)] p-3 flex justify-between items-center transition-transform">
                    <span className="text-sm font-medium text-text-primary">
                        {cartCount} item{cartCount !== 1 && 's'} · <span className="font-mono">{formatCurrency(cartTotal)}</span>
                    </span>
                    <CartSheet>
                        <button className="bg-primary text-white font-semibold rounded-lg px-4 py-2 text-sm interactive hover:bg-primary-dark">
                            View Cart →
                        </button>
                    </CartSheet>
                </div>
            )}

            {/* Mobile Bottom Tab Navigation */}
            <div className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-white border-t border-border-light h-16 flex items-center justify-around pb-1 px-2">
                <Link href="/" className={cn("flex flex-col items-center justify-center p-2 interactive w-16", pathname === '/' ? "text-primary" : "text-text-muted hover:text-text-primary")}>
                    <Home className="h-5 w-5 mb-1" />
                    <span className="text-[10px] font-medium leading-none">Home</span>
                </Link>
                <Link href="/products" className={cn("flex flex-col items-center justify-center p-2 interactive w-16", pathname === '/products' || pathname.startsWith('/products/') ? "text-primary" : "text-text-muted hover:text-text-primary")}>
                    <Search className="h-5 w-5 mb-1" />
                    <span className="text-[10px] font-medium leading-none">Search</span>
                </Link>

                {/* Mobile Cart Trigger is a bit tricky if it's strictly a sheet. We'll use the Sheet component wrapping a button here too */}
                <CartSheet>
                    <button className={cn("flex flex-col items-center justify-center p-2 interactive w-16 relative text-text-muted hover:text-text-primary")}>
                        <ShoppingBag className="h-5 w-5 mb-1" />
                        <span className="text-[10px] font-medium leading-none">Cart</span>
                        {mounted && cartCount > 0 && (
                            <span className="absolute top-1 right-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                                {cartCount}
                            </span>
                        )}
                    </button>
                </CartSheet>

                {user ? (
                    <Link href="/orders" className={cn("flex flex-col items-center justify-center p-2 interactive w-16", pathname === '/orders' ? "text-primary" : "text-text-muted hover:text-text-primary")}>
                        <User className="h-5 w-5 mb-1" />
                        <span className="text-[10px] font-medium leading-none">Account</span>
                    </Link>
                ) : (
                    <Link href="/login" className={cn("flex flex-col items-center justify-center p-2 interactive w-16 text-text-muted hover:text-text-primary")}>
                        <User className="h-5 w-5 mb-1" />
                        <span className="text-[10px] font-medium leading-none">Account</span>
                    </Link>
                )}
            </div>

            {/* Add padding to bottom on mobile to account for sticky bars */}
            <div className="md:hidden h-16 w-full" />
            {mounted && cartCount > 0 && <div className="md:hidden h-14 w-full" />}
        </>
    );
}
