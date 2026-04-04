'use client';

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { ShoppingCart, Heart, Eye, Star, Package, Download, Check } from "lucide-react";
import { QuickViewModal } from "./QuickViewModal";

interface ProductCardProps {
    product: {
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
    };
    featuredDeal?: boolean; // For the deals section highlight
}

export function ProductCard({ product, featuredDeal = false }: ProductCardProps) {
    const { addItem } = useCartStore();
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [justAdded, setJustAdded] = useState(false);

    const primaryImage = product.images?.[0] || null;
    const isOutOfStock = product.product_type === 'physical' && product.stock_quantity <= 0;

    const isSale = product.compare_at_price && product.compare_at_price > product.price;
    const discountPercent = isSale
        ? Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100)
        : 0;

    // Generate a simple deterministic random rating for the mockup 
    // In a real app this would come from the database
    const ratingCount = Math.floor(product.id.charCodeAt(0) % 50) + 5;
    const ratingValue = 4 + (product.id.charCodeAt(1) % 10) / 10;
    const starArray = [1, 2, 3, 4, 5];

    // Check if product is new (created within last 30 days)
    // For the mockup, we'll just check if it's new based on a random factor or if explicitly needed
    const isNew = product.created_at
        ? new Date(product.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        : true; // Default true for our seeded mockup

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (isOutOfStock) return;

        addItem({
            product_id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image_url: primaryImage,
            product_type: product.product_type,
            stock_quantity: product.stock_quantity,
        });

        // Show quick feedback
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1500);
    };

    const toggleWishlist = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsWishlisted(!isWishlisted);
    };

    const openQuickView = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsQuickViewOpen(true);
    };

    return (
        <>
            <Link
                href={`/products/${product.slug}`}
                className={`group flex flex-col h-full bg-bg-card rounded-xl overflow-hidden interactive border ${featuredDeal ? 'border-status-warning/30 shadow-sm' : 'border-border-light hover:border-primary/20 hover:shadow-md'}`}
            >
                {/* Image Area */}
                <div className="aspect-square relative flex items-center justify-center bg-primary-faint overflow-hidden">
                    {primaryImage ? (
                        <Image
                            src={primaryImage}
                            alt={product.name}
                            fill
                            className="object-cover object-center transition-transform duration-50 group-hover:scale-105"
                            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                        />
                    ) : (
                        <div className="text-border-light flex items-center justify-center">
                            <Package size={48} />
                        </div>
                    )}

                    {/* Quick View Button (Hover overlay) hidden on mobile, block on md */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-50 hidden md:flex cursor-pointer" onClick={openQuickView}>
                        <button className="bg-white/90 backdrop-blur-sm text-text-primary text-xs font-semibold rounded-lg px-4 py-2 shadow-sm flex items-center gap-1.5 interactive hover:bg-white hover:scale-105">
                            <Eye className="w-4 h-4" />
                            Quick View
                        </button>
                    </div>

                    {/* Mobile Quick View Icon */}
                    <button
                        onClick={openQuickView}
                        className="md:hidden absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center text-text-primary interactive opacity-0 group-hover:opacity-100"
                    >
                        <Eye className="w-4 h-4" />
                    </button>

                    {/* Top Left Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                        {isSale && (
                            <span className="bg-status-sale text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-wide shadow-sm">
                                Sale
                            </span>
                        )}
                        {isNew && (
                            <span className="bg-primary text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-wide shadow-sm">
                                New
                            </span>
                        )}
                        {product.product_type === 'digital' && (
                            <span className="bg-text-primary text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-wide shadow-sm">
                                Digital
                            </span>
                        )}
                    </div>

                    {/* Wishlist Heart */}
                    <button
                        onClick={toggleWishlist}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center z-10 interactive hover:bg-white hover:shadow-sm"
                        aria-label="Toggle Wishlist"
                    >
                        <Heart
                            className={`w-4 h-4 transition-colors duration-50 ${isWishlisted ? 'fill-status-sale text-status-sale' : 'text-text-muted'}`}
                        />
                    </button>
                </div>

                {/* Content & Action Area */}
                <div className="flex flex-col flex-grow p-4">
                    {/* Rating */}
                    <div className="flex items-center mb-1">
                        <div className="flex">
                            {starArray.map((star) => (
                                <Star
                                    key={star}
                                    className={`w-3 h-3 ${star <= Math.round(ratingValue) ? 'text-status-warning fill-status-warning' : 'text-border-light fill-border-light'}`}
                                />
                            ))}
                        </div>
                        <span className="text-xs text-text-muted ml-1">({ratingCount})</span>
                    </div>

                    {/* Name */}
                    <h3 className="text-sm font-medium text-text-primary line-clamp-2 interactive group-hover:text-primary">
                        {product.name}
                    </h3>

                    <div className="flex-grow" />

                    {/* Price */}
                    <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                        {isSale ? (
                            <>
                                <span className="text-lg font-bold text-status-sale font-mono">
                                    {formatCurrency(product.price)}
                                </span>
                                <span className="text-sm text-text-muted line-through font-mono">
                                    {formatCurrency(product.compare_at_price!)}
                                </span>
                                <span className="text-xs font-semibold text-status-sale ml-auto bg-status-sale/10 px-1.5 py-0.5 rounded">
                                    -{discountPercent}%
                                </span>
                            </>
                        ) : (
                            <span className="text-lg font-bold text-text-primary font-mono">
                                {formatCurrency(product.price)}
                            </span>
                        )}
                    </div>

                    {/* Dedicated Deal Text (Optional based on featuredDeal prop) */}
                    {featuredDeal && isSale && (
                        <div className="text-status-success font-semibold text-xs mt-1">
                            Save {formatCurrency(product.compare_at_price! - product.price)}
                        </div>
                    )}

                    {/* Add to Cart Button */}
                    <button
                        onClick={handleAddToCart}
                        disabled={isOutOfStock && !justAdded}
                        className={`w-full mt-3 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 interactive ${justAdded
                                ? 'bg-status-success text-white'
                                : isOutOfStock
                                    ? 'bg-border-light text-text-muted cursor-not-allowed'
                                    : 'bg-primary text-white hover:bg-primary-dark'
                            }`}
                    >
                        {justAdded ? (
                            <>
                                <Check className="w-4 h-4" />
                                Added!
                            </>
                        ) : isOutOfStock ? (
                            "Out of Stock"
                        ) : product.product_type === 'digital' ? (
                            <>
                                <Download className="w-4 h-4" />
                                Buy — Instant
                            </>
                        ) : (
                            <>
                                <ShoppingCart className="w-4 h-4" />
                                Add to Cart
                            </>
                        )}
                    </button>
                </div>
            </Link>

            {/* Quick View Modal injected when open */}
            {isQuickViewOpen && (
                <QuickViewModal
                    product={{ ...product, isSale, discountPercent, ratingValue, ratingCount, isNew }}
                    onClose={() => setIsQuickViewOpen(false)}
                />
            )}
        </>
    );
}
