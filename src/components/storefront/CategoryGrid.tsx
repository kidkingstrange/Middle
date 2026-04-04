'use client';

import { useState } from "react";
import { ProductCard } from "./ProductCard";
import { Package } from "lucide-react";

interface CategoryGridProps {
    products: {
        id: string;
        name: string;
        slug: string;
        price: number;
        compare_at_price: number | null;
        product_type: "physical" | "digital";
        stock_quantity: number;
        images?: string[];
        digital_file_url?: string | null;
        created_at?: string;
    }[];
}

type TabType = "All" | "Physical Goods" | "Digital Downloads" | "On Sale";

export function CategoryGrid({ products }: CategoryGridProps) {
    const [activeTab, setActiveTab] = useState<TabType>("All");
    const [displayCount, setDisplayCount] = useState(8);

    // Filter products based on active tab
    const filteredProducts = products.filter((product) => {
        if (activeTab === "All") return true;
        if (activeTab === "Physical Goods") return product.product_type === "physical";
        if (activeTab === "Digital Downloads") return product.product_type === "digital";
        if (activeTab === "On Sale") return product.compare_at_price && product.compare_at_price > product.price;
        return true;
    });

    const visibleProducts = filteredProducts.slice(0, displayCount);
    const hasMore = displayCount < filteredProducts.length;

    const handleLoadMore = () => {
        setDisplayCount(prev => prev + 8);
    };

    return (
        <>
            {/* Category Tabs (Sticky) */}
            <div className="sticky top-16 z-40 bg-white border-b border-border-light py-3 pt-4">
                <div className="max-w-7xl mx-auto px-4 md:px-6">
                    <div className="flex gap-2 overflow-x-auto hide-scrollbar snap-x pb-1">
                        {["All", "Physical Goods", "Digital Downloads", "On Sale"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => {
                                    setActiveTab(tab as TabType);
                                    setDisplayCount(8); // Reset count on tab change
                                }}
                                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium interactive snap-start ${activeTab === tab
                                    ? "bg-primary text-white"
                                    : "bg-bg-alt text-text-body hover:bg-border-light"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Product Grid */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 min-h-[500px]">
                {filteredProducts.length === 0 ? (
                    // Empty State
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-16 h-16 rounded-full bg-bg-alt flex items-center justify-center mb-4 text-border-light">
                            <Package className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-text-primary mb-1">Products coming soon</h3>
                        <p className="text-sm text-text-muted max-w-sm">We&apos;re stocking the shelves. Check back later for new arrivals.</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {visibleProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>

                        {hasMore && (
                            <div className="mt-10 flex justify-center">
                                <button
                                    onClick={handleLoadMore}
                                    className="bg-bg-alt text-text-primary font-semibold rounded-lg px-8 py-3 text-sm hover:bg-border-light interactive"
                                >
                                    Load More
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
