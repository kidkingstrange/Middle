import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import { PackageOpen, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
    title: 'Order History | Middle',
};

export default async function OrderHistoryPage() {
    const supabase = createClient();

    // Auth Validation
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        redirect('/login?redirect=/orders');
    }

    // Fetch Orders
    const { data: orders, error } = await supabase
        .from('orders')
        .select(`
            *,
            order_items (
                id,
                quantity,
                price_at_time,
                products (
                    name,
                    product_type,
                    images,
                    slug
                )
            )
        `)
        .eq('customer_id', session.user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching orders:", error);
        // Depending on error handling strategy, might show a toast or error UI
    }

    return (
        <div className="flex-1 w-full bg-neutral-50 min-h-screen py-12 md:py-24">
            <div className="container max-w-4xl border border-primary/10 rounded-3xl bg-white p-8 md:p-12 shadow-sm">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10 pb-6 border-b border-neutral-100">
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-2">Order History</h1>
                        <p className="text-neutral-500">View and track your previous purchases.</p>
                    </div>
                </div>

                {!orders || orders.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-primary-faint rounded-full flex items-center justify-center mb-6">
                            <PackageOpen className="w-10 h-10 text-primary/60" />
                        </div>
                        <h2 className="text-2xl font-serif font-semibold text-neutral-900 mb-3">No orders placed yet</h2>
                        <p className="text-neutral-500 max-w-sm mb-8">
                            Once you make a purchase, your complete transaction history and download links will appear here.
                        </p>
                        <Link href="/products" className="btn-primary h-12 px-8 shadow-md">
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {orders.map((order) => (
                            <div key={order.id} className="border border-neutral-200 rounded-xl overflow-hidden hover:border-primary/30 transition-colors bg-white">
                                {/* Order Header */}
                                <div className="bg-neutral-50 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-200 text-sm">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full md:w-auto text-neutral-600">
                                        <div>
                                            <p className="uppercase text-[10px] font-bold tracking-widest text-neutral-400 mb-1">Order Placed</p>
                                            <p className="font-medium text-neutral-900 tabular-nums">{new Date(order.created_at).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="uppercase text-[10px] font-bold tracking-widest text-neutral-400 mb-1">Total</p>
                                            <p className="font-medium text-neutral-900 tabular-nums">{formatCurrency(order.total_amount)}</p>
                                        </div>
                                        <div>
                                            <p className="uppercase text-[10px] font-bold tracking-widest text-neutral-400 mb-1">Order #</p>
                                            <p className="font-medium text-neutral-900 font-mono tracking-tighter">{order.order_number}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${order.payment_status === 'paid' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                                            {order.payment_status}
                                        </div>
                                        <div className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-neutral-200 text-neutral-700">
                                            {order.fulfillment_status}
                                        </div>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="p-6">
                                    <div className="space-y-6">
                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        {order.order_items?.map((item: any) => (
                                            <div key={item.id} className="flex gap-6 items-center">
                                                <div className="h-20 w-20 flex-shrink-0 rounded-lg border border-neutral-200 bg-primary-faint flex items-center justify-center overflow-hidden">
                                                    {item.products?.images?.[0] ? (
                                                        <Image src={item.products.images[0]} alt={item.products?.name || 'Product'} width={80} height={80} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <PackageOpen className="w-8 h-8 text-neutral-400" />
                                                    )}
                                                </div>
                                                <div className="flex-1 flex flex-col justify-center">
                                                    <h4 className="text-base font-medium text-neutral-900 mb-1 group max-w-fit">
                                                        <Link href={`/products/${item.products?.slug}`} className="hover:text-primary transition-colors flex items-center gap-2">
                                                            {item.products?.name || 'Unknown Product'}
                                                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                        </Link>
                                                    </h4>
                                                    <div className="flex items-center gap-3 text-sm text-neutral-500">
                                                        <span>Qty: <span className="text-neutral-900 font-medium tabular-nums">{item.quantity}</span></span>
                                                        <span>&middot;</span>
                                                        <span className="tabular-nums">{formatCurrency(item.price_at_time)}</span>
                                                        <span className="uppercase text-[10px] tracking-widest font-bold ml-1 bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-500">{item.products?.product_type}</span>
                                                    </div>
                                                </div>

                                                {/* Digital Download Action (Mocked until Fulfillment setup) */}
                                                {item.products?.product_type === 'digital' && order.payment_status === 'paid' && (
                                                    <button className="hidden sm:flex text-sm font-medium text-primary hover:text-primary-dark transition-colors items-center gap-1.5 px-4 py-2 bg-primary-faint rounded-md">
                                                        Download Asset
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
