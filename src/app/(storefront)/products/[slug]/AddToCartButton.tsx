'use client';

import { useState } from "react";
import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Plus, Minus, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface AddToCartButtonProps {
    product: {
        id: string;
        name: string;
        price: number;
        product_type: "physical" | "digital";
        stock_quantity: number;
        images?: string[];
    };
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
    const [quantity, setQuantity] = useState(1);
    const { items, addItem } = useCartStore();

    const isOutOfStock = product.product_type === 'physical' && product.stock_quantity <= 0;
    const isDigital = product.product_type === 'digital';

    // Check if digital item is already in cart
    const isDigitalInCart = isDigital && items.some(i => i.product_id === product.id);

    const handleIncrease = () => {
        if (!isDigital && quantity < product.stock_quantity) {
            setQuantity(q => q + 1);
        }
    };

    const handleDecrease = () => {
        if (!isDigital && quantity > 1) {
            setQuantity(q => q - 1);
        }
    };

    const handleAddToCart = () => {
        if (isOutOfStock || isDigitalInCart) return;

        addItem({
            product_id: product.id,
            name: product.name,
            price: product.price,
            quantity: isDigital ? 1 : quantity,
            image_url: product.images?.[0] || null,
            product_type: product.product_type,
            stock_quantity: product.stock_quantity,
        });

        toast.success(`${product.name} added to cart!`, {
            description: "View your cart to checkout.",
        });

        // Reset quantity selector
        setQuantity(1);
    };

    if (isOutOfStock) {
        return (
            <div className="flex flex-col gap-4">
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-error/10 text-error text-sm font-medium w-fit">
                    Out of Stock
                </div>
                <Button disabled size="lg" className="w-full sm:w-auto text-base">
                    Unavailable
                </Button>
            </div>
        );
    }

    if (isDigitalInCart) {
        return (
            <div className="flex flex-col gap-4">
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-success/10 text-success text-sm font-medium w-fit border border-success/20">
                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Already in Cart
                </div>
                <Button disabled size="lg" className="w-full sm:w-auto text-base border-success/50 bg-success/5 text-success">
                    Digital Item Selected
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col sm:flex-row gap-4 items-end sm:items-center">
            {/* Quantity Selector (Hidden for digital) */}
            {!isDigital && (
                <div className="flex flex-col gap-2 w-full sm:w-auto">
                    <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Quantity</span>
                    <div className="flex items-center rounded-lg border border-primary/20 bg-white h-12 w-full sm:w-32 shadow-sm">
                        <button
                            type="button"
                            onClick={handleDecrease}
                            className="w-10 h-full flex items-center justify-center text-neutral-500 hover:text-primary hover:bg-primary-faint transition-colors rounded-l-lg disabled:opacity-50"
                            disabled={quantity <= 1}
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <span className="flex-1 text-center text-base font-medium tabular-nums select-none">{quantity}</span>
                        <button
                            type="button"
                            onClick={handleIncrease}
                            className="w-10 h-full flex items-center justify-center text-neutral-500 hover:text-primary hover:bg-primary-faint transition-colors rounded-r-lg disabled:opacity-50"
                            disabled={quantity >= product.stock_quantity}
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    <span className="text-xs text-neutral-400">{product.stock_quantity} available</span>
                </div>
            )}

            {/* Add to Cart Button */}
            <Button
                onClick={handleAddToCart}
                size="lg"
                className="w-full sm:w-auto sm:flex-1 h-12 text-base shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all btn-primary"
            >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
            </Button>
        </div>
    );
}
