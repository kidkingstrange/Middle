'use client';

import { useCartStore } from "@/store/cart";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Trash2, Plus, Minus, Package, FileIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";

interface CartSheetProps {
    children?: React.ReactNode;
}

export function CartSheet({ children }: CartSheetProps) {
    const { items, removeItem, updateQuantity, getCartTotal, getCartCount } = useCartStore();
    const isClient = typeof window !== 'undefined'; // Ensure hydration match

    if (!isClient) {
        return children ? <>{children}</> : (
            <Button variant="ghost" size="icon" className="relative group hover:text-primary transition-colors">
                <ShoppingCart className="w-5 h-5 flex-shrink-0" />
            </Button>
        );
    }

    return (
        <Sheet>
            <SheetTrigger asChild>
                {children ? children : (
                    <Button variant="ghost" size="icon" className="relative group hover:text-primary transition-colors">
                        <ShoppingCart className="w-5 h-5 flex-shrink-0" />
                        {getCartCount() > 0 && (
                            <span className="absolute -top-1 -right-1 bg-accent text-neutral-900 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                                {getCartCount()}
                            </span>
                        )}
                    </Button>
                )}
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md flex flex-col pt-10">
                <SheetHeader>
                    <SheetTitle>Your Cart ({getCartCount()})</SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto py-6 space-y-6">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full space-y-4 text-center">
                            <ShoppingCart className="w-12 h-12 text-neutral-200" />
                            <p className="text-lg font-medium text-neutral-900">Your cart is empty</p>
                            <p className="text-sm text-neutral-500 max-w-[200px]">Looks like you haven&apos;t added anything to your cart yet.</p>
                            <Button asChild className="btn-primary mt-4" variant="default">
                                <Link href="/products">Start Shopping</Link>
                            </Button>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="flex gap-4 border-b border-primary/10 pb-4">
                                {/* Product Image */}
                                <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-primary/10 bg-primary-faint flex items-center justify-center">
                                    {item.image_url ? (
                                        <Image
                                            src={item.image_url}
                                            alt={item.name}
                                            width={80}
                                            height={80}
                                            className="h-full w-full object-cover object-center"
                                        />
                                    ) : (
                                        item.product_type === 'digital' ? <FileIcon className="w-8 h-8 text-primary/40" /> : <Package className="w-8 h-8 text-primary/40" />
                                    )}
                                </div>

                                {/* Product Details */}
                                <div className="flex flex-1 flex-col">
                                    <div>
                                        <div className="flex justify-between text-base font-medium text-neutral-900 mb-1">
                                            <h3 className="line-clamp-2 leading-tight">
                                                <Link href={`/products/${item.product_id}`} className="hover:text-primary transition-colors">
                                                    {item.name}
                                                </Link>
                                            </h3>
                                            <p className="ml-4 tabular-nums">{formatCurrency(item.price * item.quantity)}</p>
                                        </div>
                                        <p className="mt-1 text-xs text-neutral-500 uppercase tracking-wider">{item.product_type}</p>
                                    </div>
                                    <div className="flex flex-1 items-end justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="text-neutral-500">Qty</span>
                                            <div className="flex items-center rounded-md border border-primary/20 bg-background h-8">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    className="w-8 h-full flex items-center justify-center text-neutral-500 hover:text-primary hover:bg-primary-faint transition-colors disabled:opacity-50"
                                                    disabled={item.quantity <= 1 || item.product_type === 'digital'}
                                                >
                                                    <Minus className="w-3 h-3" />
                                                </button>
                                                <span className="w-8 text-center text-sm font-medium tabular-nums select-none">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    className="w-8 h-full flex items-center justify-center text-neutral-500 hover:text-primary hover:bg-primary-faint transition-colors disabled:opacity-50"
                                                    disabled={item.quantity >= item.stock_quantity || item.product_type === 'digital'}
                                                >
                                                    <Plus className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex">
                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.id)}
                                                className="font-medium text-error hover:text-error/80 flex items-center gap-1 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                <span className="sr-only">Remove</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="border-t border-primary/10 py-6 space-y-4">
                        <div className="flex justify-between text-base font-medium text-neutral-900">
                            <p>Subtotal</p>
                            <p className="tabular-nums">{formatCurrency(getCartTotal())}</p>
                        </div>
                        <p className="text-xs text-neutral-500 text-center">
                            Shipping and taxes calculated at checkout.
                        </p>
                        <div className="mt-6">
                            <Button asChild className="w-full btn-primary h-12 text-lg font-semibold shadow-md hover:shadow-lg transition-all" variant="default">
                                <Link href="/checkout">Proceed to Checkout</Link>
                            </Button>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
