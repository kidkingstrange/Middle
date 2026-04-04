import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import { formatCurrency } from "@/lib/utils";
import { Package, FileIcon, ShieldCheck, Truck } from "lucide-react";
import { AddToCartButton } from "./AddToCartButton";

export const revalidate = 3600;

export default async function SingleProductPage({
    params,
}: {
    params: { slug: string }
}) {
    const supabase = createClient();
    const { slug } = params;

    const { data: product } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

    if (!product) {
        notFound();
    }

    const primaryImage = product.images?.[0] || null;

    return (
        <div className="w-full bg-white">
            <div className="container py-12 md:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">

                    {/* Image Gallery Column */}
                    <div className="flex flex-col gap-4">
                        <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-primary-faint flex items-center justify-center border border-primary/10">
                            {primaryImage ? (
                                <Image
                                    src={primaryImage}
                                    alt={product.name}
                                    fill
                                    className="object-cover object-center"
                                    sizes="(min-width: 1024px) 50vw, 100vw"
                                    priority
                                />
                            ) : (
                                <div className="text-primary/30 flex flex-col items-center">
                                    {product.product_type === 'digital' ? <FileIcon className="w-24 h-24 mb-4" /> : <Package className="w-24 h-24 mb-4" />}
                                    <span className="text-sm font-medium uppercase tracking-widest">{product.product_type} product</span>
                                </div>
                            )}

                            {/* Badge */}
                            {product.product_type === 'digital' && (
                                <span className="absolute top-4 left-4 bg-primary-dark text-white text-xs font-bold px-3 py-1 rounded-sm shadow-md uppercase tracking-wider z-10">
                                    Digital Download
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Product Details Column */}
                    <div className="flex flex-col justify-center">
                        <div className="mb-2">
                            <a href="/products" className="text-sm font-medium text-neutral-500 hover:text-primary transition-colors lowercase">
                                {product.category || 'All products'}
                            </a>
                        </div>

                        <h1 className="text-3xl md:text-5xl font-serif font-bold text-neutral-900 mb-4 leading-tight">
                            {product.name}
                        </h1>

                        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-primary/10">
                            <span className="text-3xl font-semibold text-neutral-900 tabular-nums">
                                {formatCurrency(product.price)}
                            </span>
                            {product.compare_at_price && product.compare_at_price > product.price && (
                                <span className="text-xl font-medium text-neutral-400 line-through tabular-nums">
                                    {formatCurrency(product.compare_at_price)}
                                </span>
                            )}
                            {product.compare_at_price && product.compare_at_price > product.price && (
                                <span className="bg-accent text-neutral-900 text-sm font-bold px-3 py-1 rounded-full shadow-sm ml-auto">
                                    Sale
                                </span>
                            )}
                        </div>

                        {/* Description */}
                        <div className="prose prose-neutral max-w-none text-neutral-600 mb-8 leading-relaxed">
                            {product.description ? (
                                <p className="whitespace-pre-line">{product.description}</p>
                            ) : (
                                <p className="italic">No description provided for this product.</p>
                            )}
                        </div>

                        {/* Interactive Client Component for Cart */}
                        <div className="mb-10 p-6 bg-primary-faint/30 rounded-xl border border-primary/5">
                            <AddToCartButton product={product} />
                        </div>

                        {/* Value Props */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-primary/10">
                            <div className="flex items-center gap-3 text-sm font-medium text-neutral-600">
                                <div className="w-10 h-10 rounded-full bg-primary-faint flex items-center justify-center text-primary-dark shrink-0">
                                    <ShieldCheck className="w-5 h-5" />
                                </div>
                                Secure Payment Via Paystack
                            </div>
                            {product.product_type === 'digital' ? (
                                <div className="flex items-center gap-3 text-sm font-medium text-neutral-600">
                                    <div className="w-10 h-10 rounded-full bg-primary-faint flex items-center justify-center text-primary-dark shrink-0">
                                        <FileIcon className="w-5 h-5" />
                                    </div>
                                    Instant Download Delivery
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 text-sm font-medium text-neutral-600">
                                    <div className="w-10 h-10 rounded-full bg-primary-faint flex items-center justify-center text-primary-dark shrink-0">
                                        <Truck className="w-5 h-5" />
                                    </div>
                                    Fast NGN Shipping
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
