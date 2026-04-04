import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/storefront/ProductCard";
import { CategoryGrid } from "@/components/storefront/CategoryGrid";
import { ShieldCheck, Truck, Download, Package } from "lucide-react";

export const revalidate = 3600; // Revalidate every hour

export default async function StorefrontHomepage() {
    const supabase = createClient();

    // Fetch all active products
    const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

    const activeProducts = products || [];

    // Derive Deals
    const deals = activeProducts.filter(p => p.compare_at_price && p.compare_at_price > p.price).slice(0, 4);

    // Derive New Arrivals (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const newArrivals = activeProducts.filter(p => new Date(p.created_at) > thirtyDaysAgo).slice(0, 4);

    return (
        <div className="flex flex-col w-full bg-bg">

            {/* 1. HERO - Compact, Product Focused */}
            <section className="bg-primary text-white w-full border-b border-primary-dark">
                <div className="max-w-7xl mx-auto px-4 md:px-6 h-[200px] md:h-[280px] flex items-center justify-between">
                    {/* Left content (60%) */}
                    <div className="flex flex-col justify-center w-full md:w-[60%]">
                        <span className="text-[10px] md:text-xs uppercase tracking-widest text-white/70 font-bold mb-2 md:mb-3">
                            New This Week
                        </span>
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white max-w-lg leading-tight mb-4 md:mb-5 font-brand">
                            Quality finds at honest prices.
                        </h1>
                        <div>
                            <Link href="/products" className="inline-block bg-white text-primary font-semibold rounded-lg px-6 py-2.5 text-sm md:text-base hover:bg-primary-faint interactive">
                                Shop Now →
                            </Link>
                        </div>
                    </div>

                    {/* Right content (40%) - Floating specific items */}
                    <div className="hidden md:flex w-[40%] h-full relative items-center justify-end pr-8">
                        {/* If we have products with images, show them in a tight floating cluster */}
                        {activeProducts.length >= 2 ? (
                            <div className="relative w-64 h-64">
                                {/* Back Product */}
                                {activeProducts[1].images?.[0] && (
                                    <div className="absolute top-4 right-4 w-40 h-40 rounded-xl overflow-hidden border-4 border-primary shadow-2xl rotate-6 opacity-80">
                                        <img src={activeProducts[1].images[0]} alt="" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                {/* Front Product */}
                                {activeProducts[0].images?.[0] && (
                                    <div className="absolute bottom-4 left-4 w-48 h-48 rounded-xl overflow-hidden border-4 border-white shadow-2xl -rotate-3 z-10 bg-white">
                                        <img src={activeProducts[0].images[0]} alt="" className="w-full h-full object-cover" />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="w-56 h-56 border-2 border-dashed border-white/20 rounded-2xl flex items-center justify-center opacity-50">
                                <Package className="w-16 h-16 text-white/40" />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* 2. TRUST BAR */}
            <section className="bg-bg-alt border-y border-border-light py-3 w-full">
                <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-center items-center gap-4 md:gap-12 flex-wrap">
                    <div className="flex items-center gap-2 text-xs md:text-sm text-text-muted font-medium">
                        <ShieldCheck className="w-4 h-4 text-status-success" />
                        <span>Secure Checkout</span>
                    </div>
                    <span className="text-border-light hidden md:block">•</span>
                    <div className="flex items-center gap-2 text-xs md:text-sm text-text-muted font-medium">
                        <Truck className="w-4 h-4" />
                        <span>Nationwide Delivery</span>
                    </div>
                    <span className="text-border-light hidden sm:block">•</span>
                    <div className="flex items-center gap-2 text-xs md:text-sm text-text-muted font-medium hidden sm:flex">
                        <Download className="w-4 h-4 text-primary" />
                        <span>Instant Digital Downloads</span>
                    </div>
                </div>
            </section>

            {/* 3 & 4. CATEGORY TABS & MAIN PRODUCT GRID */}
            {/* The Category Grid wraps the sticky tabs and the main render array so it filters cleanly on client side */}
            <CategoryGrid products={activeProducts} />

            {/* 5. DEALS SECTION */}
            {deals.length > 0 && (
                <section className="bg-[#FFF7ED] border-y border-[#FDE8CD] py-12 w-full">
                    <div className="max-w-7xl mx-auto px-4 md:px-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-text-primary">🔥 Today&apos;s Deals</h2>
                            <Link href="/products?sale=true" className="text-sm font-medium text-primary hover:underline interactive">
                                See All Deals →
                            </Link>
                        </div>
                        {/* Wrap in overflow-x-auto for horizontal scroll on mobile */}
                        <div className="flex overflow-x-auto gap-4 md:grid md:grid-cols-3 lg:grid-cols-4 md:gap-6 pb-4 snap-x hide-scrollbar">
                            {deals.map((product) => (
                                <div key={product.id} className="min-w-[260px] md:min-w-0 snap-start">
                                    <ProductCard product={product} featuredDeal={true} />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 6. JUST ARRIVED SECTION */}
            <section className="py-12 w-full bg-bg">
                <div className="max-w-7xl mx-auto px-4 md:px-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-text-primary">Just Arrived</h2>
                        <Link href="/products?new=true" className="text-sm font-medium text-primary hover:underline interactive">
                            View All →
                        </Link>
                    </div>

                    {newArrivals.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {newArrivals.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 border border-border-light rounded-2xl bg-bg-alt">
                            <p className="text-text-muted text-center mb-4">New products dropping soon. Stay tuned.</p>
                            <button className="border border-border-light rounded-lg px-4 py-2 text-sm text-text-primary font-medium hover:bg-white interactive bg-transparent">
                                Notify Me
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* 7. WHY MIDDLE - Social Proof Strip */}
            <section className="bg-bg-alt py-10 w-full border-t border-border-light">
                <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    <div>
                        <div className="text-2xl md:text-3xl font-bold text-primary font-mono mb-1">1,000+</div>
                        <div className="text-[10px] md:text-xs text-text-muted uppercase tracking-wider font-bold">Happy Customers</div>
                    </div>
                    <div>
                        <div className="text-2xl md:text-3xl font-bold text-primary font-mono mb-1">Secure</div>
                        <div className="text-[10px] md:text-xs text-text-muted uppercase tracking-wider font-bold">Paystack Payments</div>
                    </div>
                    <div>
                        <div className="text-2xl md:text-3xl font-bold text-primary font-mono mb-1">Fast</div>
                        <div className="text-[10px] md:text-xs text-text-muted uppercase tracking-wider font-bold">Delivery</div>
                    </div>
                    <div>
                        <div className="text-2xl md:text-3xl font-bold text-primary font-mono mb-1">4.8★</div>
                        <div className="text-[10px] md:text-xs text-text-muted uppercase tracking-wider font-bold">Customer Rating</div>
                    </div>
                </div>
            </section>

            {/* 8. NEWSLETTER SECTION */}
            <section className="w-full px-4 md:px-6 my-12 bg-bg flex justify-center">
                <div className="bg-primary py-12 px-6 md:px-12 w-full max-w-7xl rounded-2xl text-center shadow-lg">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Get the best deals first</h2>
                    <p className="text-sm md:text-base text-white/70 mb-8 max-w-md mx-auto">
                        No spam, just drops you&apos;ll actually care about.
                    </p>
                    <form className="flex flex-col sm:flex-row max-w-md mx-auto bg-white rounded-lg p-1.5 shadow-sm" action="">
                        <input
                            type="email"
                            placeholder="Email address"
                            required
                            className="flex-1 px-4 py-2.5 text-sm md:text-base border-0 bg-transparent focus:outline-none text-text-primary rounded-md placeholder:text-text-muted"
                        />
                        <button
                            type="button"
                            className="bg-accent text-text-primary font-bold rounded-md px-6 py-2.5 text-sm md:text-base interactive hover:bg-accent-hover mt-2 sm:mt-0"
                        >
                            Subscribe
                        </button>
                    </form>
                </div>
            </section>

        </div>
    );
}
