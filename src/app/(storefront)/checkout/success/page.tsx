'use client';

import { useEffect, useState, Suspense } from "react";
import { useCartStore } from "@/store/cart";
import { CheckCircle2, Package, Search, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessContent() {
    const { clearCart } = useCartStore();
    const searchParams = useSearchParams();
    const [reference, setReference] = useState<string | null>(null);

    useEffect(() => {
        // Clear the cart when the user lands on the success page
        clearCart();

        // Grab the payment reference
        const ref = searchParams.get('ref');
        if (ref) {
            setReference(ref);
        }
    }, [clearCart, searchParams]);

    return (
        <div className="flex-1 w-full bg-neutral-50 min-h-[80vh] flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white p-8 md:p-10 rounded-3xl border border-primary/10 shadow-lg text-center">

                <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                </div>

                <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-3">Order Successful!</h1>
                <p className="text-neutral-500 mb-8">
                    Thank you for your purchase. Your order has been received and is currently being processed.
                </p>

                {reference && (
                    <div className="bg-neutral-50 rounded-xl p-4 mb-8 border border-neutral-100 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                        <p className="text-xs uppercase font-bold tracking-widest text-neutral-400 mb-1">Transaction Reference</p>
                        <p className="font-mono text-neutral-900 font-medium tracking-tighter break-all">{reference}</p>
                    </div>
                )}

                <div className="space-y-3">
                    <Link href="/orders" className="w-full btn-primary h-12 flex items-center justify-center">
                        <Package className="w-4 h-4 mr-2" />
                        View Order History
                    </Link>
                    <Link href="/products" className="w-full h-12 flex items-center justify-center text-neutral-600 font-medium hover:bg-neutral-50 rounded-xl transition-colors border border-transparent hover:border-neutral-200">
                        <Search className="w-4 h-4 mr-2" />
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={<div className="flex-1 w-full flex min-h-[80vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
            <SuccessContent />
        </Suspense>
    );
}
