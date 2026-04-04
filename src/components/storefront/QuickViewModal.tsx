'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { X, Star, ShoppingCart, Download, Check, Package } from "lucide-react";

interface QuickViewProps {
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
        description?: string;
        isSale: boolean;
        discountPercent: number;
        ratingValue: number;
        ratingCount: number;
        isNew: boolean;
    };
    onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewProps) {
    const { addItem } = useCartStore();
    const [quantity, setQuantity] = useState(1);
    const [justAdded, setJustAdded] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    const primaryImage = product.images?.[0] || null;
    const isOutOfStock = product.product_type === 'physical' && product.stock_quantity <= 0;
    const starArray = [1, 2, 3, 4, 5];

    // Handle escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') handleClose();
        };
        document.addEventListener('keydown', handleKeyDown);

        // Prevent body scroll when open
        document.body.style.overflow = 'hidden';

        // Trigger entrance animation
        requestAnimationFrame(() => setIsAnimating(true));

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleClose = () => {
        setIsAnimating(false);
        // Wait for transition before actual unmount
        setTimeout(onClose, 150);
    };

    const handleAddToCart = () => {
        if (isOutOfStock) return;

        addItem({
            product_id: product.id,
            name: product.name,
            price: product.price,
            quantity: product.product_type === 'digital' ? 1 : quantity,
            image_url: primaryImage,
            product_type: product.product_type,
            stock_quantity: product.stock_quantity,
        });

        setJustAdded(true);
        setTimeout(() => {
            setJustAdded(false);
            handleClose(); // Auto close after adding
        }, 1500);
    };

    const decreaseQuantity = () => setQuantity(prev => Math.max(1, prev - 1));
    const increaseQuantity = () => {
        if (product.product_type === 'physical') {
            setQuantity(prev => Math.min(product.stock_quantity, prev + 1));
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-150 p-0 md:p-4" style={{ opacity: isAnimating ? 1 : 0 }} onClick={handleClose}>
            {/* Modal Content */}
            <div
                className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-3xl overflow-hidden relative flex flex-col md:flex-row shadow-2xl transition-transform duration-150"
                style={{ transform: isAnimating ? 'translateY(0) scale(1)' : 'translateY(100%) md:translateY(0) md:scale(0.95)' }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/80 backdrop-blur flex items-center justify-center text-text-primary hover:bg-border-light transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Left: Image (50%) */}
                <div className="w-full md:w-1/2 aspect-square relative bg-primary-faint flex items-center justify-center">
                    {primaryImage ? (
                        <Image
                            src={primaryImage}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 50vw"
                        />
                    ) : (
                        <Package className="w-16 h-16 text-border-light" />
                    )}

                    {/* Badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-1">
                        {product.isSale && (
                            <span className="bg-status-sale text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-wide">
                                Sale
                            </span>
                        )}
                        {product.product_type === 'digital' && (
                            <span className="bg-text-primary text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-wide">
                                Digital
                            </span>
                        )}
                    </div>
                </div>

                {/* Right: Content (50%) */}
                <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col max-h-[70vh] md:max-h-none overflow-y-auto">
                    {/* Rating */}
                    <div className="flex items-center mb-2">
                        <div className="flex">
                            {starArray.map((star) => (
                                <Star
                                    key={star}
                                    className={`w-4 h-4 ${star <= Math.round(product.ratingValue) ? 'text-status-warning fill-status-warning' : 'text-border-light fill-border-light'}`}
                                />
                            ))}
                        </div>
                        <span className="text-sm text-text-muted ml-2">({product.ratingCount} reviews)</span>
                    </div>

                    <h2 className="text-xl md:text-2xl font-bold text-text-primary mb-4 leading-tight">
                        {product.name}
                    </h2>

                    {/* Price */}
                    <div className="mb-4 flex items-baseline gap-3">
                        {product.isSale ? (
                            <>
                                <span className="text-2xl md:text-3xl font-bold text-status-sale font-mono">
                                    {formatCurrency(product.price)}
                                </span>
                                <span className="text-lg text-text-muted line-through font-mono">
                                    {formatCurrency(product.compare_at_price!)}
                                </span>
                            </>
                        ) : (
                            <span className="text-2xl md:text-3xl font-bold text-text-primary font-mono">
                                {formatCurrency(product.price)}
                            </span>
                        )}
                    </div>

                    <p className="text-sm text-text-body mb-6 line-clamp-4 leading-relaxed">
                        {product.description || "A premium offering from the Middle catalog. Click through to view more dimensions, formatting options, and technical specifications."}
                    </p>

                    <div className="mt-auto space-y-4">
                        {/* Quantity Selector (Only for physical) */}
                        {product.product_type === 'physical' && !isOutOfStock && (
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-semibold text-text-primary">Quantity</span>
                                <div className="flex items-center border border-border-light rounded-lg overflow-hidden h-10 w-28">
                                    <button
                                        onClick={decreaseQuantity}
                                        className="flex-1 h-full flex items-center justify-center text-text-primary hover:bg-bg-alt interactive"
                                    >
                                        -
                                    </button>
                                    <span className="flex-1 h-full flex items-center justify-center font-mono text-sm border-x border-border-light">
                                        {quantity}
                                    </span>
                                    <button
                                        onClick={increaseQuantity}
                                        className="flex-1 h-full flex items-center justify-center text-text-primary hover:bg-bg-alt interactive"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Add to Cart */}
                        <button
                            onClick={handleAddToCart}
                            disabled={isOutOfStock && !justAdded}
                            className={`w-full py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 interactive ${justAdded
                                    ? 'bg-status-success text-white'
                                    : isOutOfStock
                                        ? 'bg-border-light text-text-muted cursor-not-allowed'
                                        : 'bg-primary text-white hover:bg-primary-dark'
                                }`}
                        >
                            {justAdded ? (
                                <>
                                    <Check className="w-5 h-5" />
                                    Added to Cart!
                                </>
                            ) : isOutOfStock ? (
                                "Out of Stock"
                            ) : product.product_type === 'digital' ? (
                                <>
                                    <Download className="w-5 h-5" />
                                    Buy — Instant Download
                                </>
                            ) : (
                                <>
                                    <ShoppingCart className="w-5 h-5" />
                                    Add to Cart — {formatCurrency(product.price * quantity)}
                                </>
                            )}
                        </button>

                        <Link
                            href={`/products/${product.slug}`}
                            className="block text-center text-sm font-medium text-primary hover:text-primary-dark interactive py-2"
                        >
                            View Full Details →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
