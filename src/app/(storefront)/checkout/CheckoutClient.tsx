'use client';

import { usePaystackPayment } from 'react-paystack';
import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cart";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Package, FileIcon, Loader2, ShieldCheck } from "lucide-react";

export default function CheckoutClient() {
    const { items, getCartTotal } = useCartStore();
    const [isLoaded, setIsLoaded] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [user, setUser] = useState<import("@supabase/supabase-js").User | null>(null);
    const supabase = createClient();
    const router = useRouter();

    // Form state
    const [formData, setFormData] = useState({
        email: "",
        firstName: "",
        lastName: "",
        address: "",
        city: "",
        state: "",
        phone: "",
    });

    useEffect(() => {
        setIsLoaded(true);
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                setUser(session.user);
                setFormData(prev => ({ ...prev, email: session.user.email || "" }));
            }
        };
        checkUser();
    }, [supabase]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const hasPhysicalItems = items.some(item => item.product_type === 'physical');
    const subtotal = getCartTotal();
    const shippingCost = hasPhysicalItems ? 2500 : 0; // Flat rate mock
    const total = subtotal + shippingCost;

    const paystackConfig = {
        reference: `ORD_${new Date().getTime().toString()}`,
        email: formData.email || "guest@example.com",
        amount: total * 100, // Kobo
        publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY as string || "",
        metadata: {
            custom_fields: [
                {
                    display_name: "Customer Name",
                    variable_name: "customer_name",
                    value: `${formData.firstName} ${formData.lastName}`.trim()
                },
                {
                    display_name: "Phone Number",
                    variable_name: "phone_number",
                    value: formData.phone
                }
            ],
            cart_items: items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price, product_type: i.product_type })),
            user_id: user?.id || null
        }
    };

    const initializePayment = usePaystackPayment(paystackConfig);

    const handleCheckout = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        initializePayment({
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onSuccess: (reference: any) => {
                router.push(`/checkout/success?ref=${reference.reference}`);
            },
            onClose: () => {
                setIsSubmitting(false);
            }
        });
    };

    if (!isLoaded) {
        return (
            <div className="w-full flex-1 flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="w-full flex-1 flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <Package className="w-16 h-16 text-neutral-300 mb-6" />
                <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-4">Your cart is empty</h1>
                <p className="text-neutral-500 max-w-md mb-8">
                    You need to add items to your cart before proceeding to checkout.
                </p>
                <Button onClick={() => router.push('/products')} size="lg" className="btn-primary">
                    Return to Shop
                </Button>
            </div>
        );
    }

    return (
        <div className="w-full bg-neutral-50 min-h-screen pb-24">
            <div className="container max-w-6xl pt-12 md:pt-16">
                <div className="mb-8">
                    <h1 className="text-3xl font-serif font-bold text-neutral-900">Checkout</h1>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">

                    {/* Left Column: Form */}
                    <div className="w-full lg:w-3/5 space-y-8">

                        <form id="checkout-form" onSubmit={handleCheckout} className="space-y-8 bg-white p-6 md:p-8 rounded-2xl border border-primary/10 shadow-sm">

                            {/* Contact Info */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl font-serif font-semibold text-neutral-900">Contact Information</h2>
                                    {!user && (
                                        <span className="text-sm text-neutral-500">
                                            Already have an account? <button type="button" onClick={() => router.push('/login?redirect=/checkout')} className="text-primary hover:underline font-medium">Log in</button>
                                        </span>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <label htmlFor="email" className="text-sm font-medium text-neutral-700">Email Address</label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className="h-12"
                                        readOnly={!!user} // If logged in, email is fixed
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label htmlFor="phone" className="text-sm font-medium text-neutral-700">Phone Number</label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        required
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className="h-12"
                                    />
                                </div>
                            </div>

                            {/* Shipping Info (Only if physical items exist) */}
                            {hasPhysicalItems && (
                                <div className="space-y-4 pt-6 border-t border-neutral-100">
                                    <h2 className="text-xl font-serif font-semibold text-neutral-900 mb-4">Shipping Address</h2>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <label htmlFor="firstName" className="text-sm font-medium text-neutral-700">First Name</label>
                                            <Input id="firstName" name="firstName" required value={formData.firstName} onChange={handleInputChange} className="h-12" />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor="lastName" className="text-sm font-medium text-neutral-700">Last Name</label>
                                            <Input id="lastName" name="lastName" required value={formData.lastName} onChange={handleInputChange} className="h-12" />
                                        </div>
                                    </div>

                                    <div className="grid gap-2">
                                        <label htmlFor="address" className="text-sm font-medium text-neutral-700">Street Address</label>
                                        <Input id="address" name="address" required value={formData.address} onChange={handleInputChange} className="h-12" />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <label htmlFor="city" className="text-sm font-medium text-neutral-700">City</label>
                                            <Input id="city" name="city" required value={formData.city} onChange={handleInputChange} className="h-12" />
                                        </div>
                                        <div className="grid gap-2">
                                            <label htmlFor="state" className="text-sm font-medium text-neutral-700">State / Province</label>
                                            <Input id="state" name="state" required value={formData.state} onChange={handleInputChange} className="h-12" />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Digital Notice */}
                            {!hasPhysicalItems && (
                                <div className="p-4 bg-primary-faint/50 border border-primary/20 rounded-xl text-primary-dark text-sm">
                                    Your cart only contains digital items. They will be delivered instantly to {formData.email || 'your email'} upon successful payment.
                                </div>
                            )}

                        </form>
                    </div>

                    {/* Right Column: Order Summary */}
                    <div className="w-full lg:w-2/5 flex flex-col gap-6">
                        <div className="bg-white p-6 md:p-8 rounded-2xl border border-primary/10 shadow-sm sticky top-24">
                            <h2 className="text-xl font-serif font-semibold text-neutral-900 mb-6">Order Summary</h2>

                            {/* Items List */}
                            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-4 items-start">
                                        <div className="relative h-16 w-16 flex-shrink-0 rounded-md bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center">
                                            {item.image_url ? (
                                                <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                                            ) : (
                                                item.product_type === 'digital' ? <FileIcon className="w-6 h-6 text-neutral-400" /> : <Package className="w-6 h-6 text-neutral-400" />
                                            )}
                                            <span className="absolute -top-2 -right-2 bg-neutral-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full z-10">
                                                {item.quantity}
                                            </span>
                                        </div>
                                        <div className="flex-1 flex flex-col justify-center min-h-[4rem]">
                                            <p className="text-sm font-medium text-neutral-900 line-clamp-2 leading-tight">{item.name}</p>
                                            <p className="text-xs text-neutral-500 uppercase tracking-widest mt-1">{item.product_type}</p>
                                        </div>
                                        <div className="text-sm font-medium text-neutral-900 pt-1">
                                            {formatCurrency(item.price * item.quantity)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Totals */}
                            <div className="space-y-3 pt-6 border-t border-neutral-100 text-sm">
                                <div className="flex justify-between text-neutral-600">
                                    <span>Subtotal</span>
                                    <span className="font-medium text-neutral-900">{formatCurrency(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-neutral-600">
                                    <span>Shipping</span>
                                    <span className="font-medium text-neutral-900">{hasPhysicalItems ? formatCurrency(shippingCost) : 'Free'}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-4 mt-4 border-t border-neutral-200">
                                <span className="text-base font-semibold text-neutral-900">Total</span>
                                <span className="text-2xl font-bold text-neutral-900">{formatCurrency(total)}</span>
                            </div>

                            <Button
                                type="submit"
                                form="checkout-form"
                                disabled={isSubmitting || items.length === 0}
                                className="w-full mt-8 h-14 text-lg font-semibold shadow-xl shadow-primary/20 hover:shadow-primary/40 btn-primary transition-all relative overflow-hidden group"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : (
                                    <>
                                        <ShieldCheck className="w-5 h-5 mr-2 text-white/80" />
                                        Pay {formatCurrency(total)}
                                    </>
                                )}
                            </Button>

                            <p className="text-xs text-center text-neutral-500 mt-4 flex items-center justify-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5" /> Payments processed securely via Paystack
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
