import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin, Package, CalendarDays, ExternalLink } from "lucide-react";
import { redirect } from "next/navigation";

export const metadata = {
    title: 'Customer Details | Admin Dashboard',
};

export default async function CustomerDetailPage({ params }: { params: { id: string } }) {
    const supabase = createClient();

    // Verify Admin rights
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) redirect('/login');

    const { data: profile } = await supabase
        .from('customers')
        .select('is_admin')
        .eq('id', session.user.id)
        .single();

    if (!profile?.is_admin) redirect('/');

    // Fetch Target Customer
    const { data: customer, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', params.id)
        .single();

    if (error || !customer) {
        console.error("Error fetching customer:", error);
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <h2 className="text-2xl font-serif font-bold text-neutral-900 mb-2">Customer Not Found</h2>
                <Link href="/admin/customers" className="text-primary hover:underline">Return to list</Link>
            </div>
        );
    }

    // Fetch Customer Orders
    const { data: orders } = await supabase
        .from('orders')
        .select(`
            id,
            order_number,
            total,
            status,
            payment_status,
            created_at,
            items
        `)
        .eq('customer_id', params.id)
        .order('created_at', { ascending: false });

    const customerOrders = orders || [];

    return (
        <div className="flex-1 space-y-8 max-w-5xl">
            {/* Header & Back Navigation */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/customers" className="p-2 border border-neutral-200 rounded-lg bg-white text-neutral-500 hover:text-primary transition-colors hover:border-primary/30">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-serif font-bold text-neutral-900 tracking-tight">
                            {customer.first_name ? `${customer.first_name} ${customer.last_name || ''}` : 'Guest User'}
                        </h1>
                        <p className="text-neutral-500 text-sm mt-0.5">Joined {new Date(customer.created_at).toLocaleDateString()}</p>
                    </div>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${customer.customer_segment === 'vip' ? 'bg-accent/10 text-accent-hover' : customer.customer_segment === 'returning' ? 'bg-primary/10 text-primary-dark' : 'bg-neutral-100 text-neutral-600'}`}>
                    {customer.customer_segment || 'New segment'}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Left Column: Basic Info Card */}
                <div className="col-span-1 space-y-6">
                    <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-6">
                        <h3 className="text-sm font-semibold uppercase tracking-widest text-neutral-400 mb-6">Contact Information</h3>

                        <div className="space-y-4 text-sm text-neutral-700">
                            <div className="flex gap-3">
                                <Mail className="w-5 h-5 text-neutral-400 shrink-0" />
                                <a href={`mailto:${customer.email}`} className="text-primary hover:underline">{customer.email}</a>
                            </div>

                            {customer.phone && (
                                <div className="flex gap-3">
                                    <Phone className="w-5 h-5 text-neutral-400 shrink-0" />
                                    <span>{customer.phone}</span>
                                </div>
                            )}

                            {customer.address && Object.keys(customer.address).length > 0 && (
                                <div className="flex gap-3">
                                    <MapPin className="w-5 h-5 text-neutral-400 shrink-0" />
                                    <span>
                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        {(customer.address as any).street}, {(customer.address as any).city}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 space-y-6">
                        <h3 className="text-sm font-semibold uppercase tracking-widest text-neutral-400">Total Lifetime Value</h3>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-bold text-neutral-900">{formatCurrency(Number(customer.total_spent || 0))}</span>
                            <span className="text-sm text-neutral-500 pb-1">{customer.total_orders || 0} Orders</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Order History Table */}
                <div className="col-span-1 lg:col-span-2 bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
                        <h3 className="font-serif font-bold text-xl text-neutral-900 flex items-center gap-2">
                            <Package className="w-5 h-5 text-neutral-400" />
                            Order History
                        </h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-neutral-50/50 border-b border-neutral-100 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Order</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Items</th>
                                    <th className="px-6 py-4">Total</th>
                                    <th className="px-6 py-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 text-sm">
                                {customerOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-neutral-500">
                                            <CalendarDays className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
                                            <p>No orders recorded for this customer yet.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    customerOrders.map((order) => {
                                        // Parse items count
                                        const parsedItems = Array.isArray(order.items) ? order.items : [];
                                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                        const itemCount = parsedItems.reduce((acc: number, curr: any) => acc + (curr.quantity || 1), 0);

                                        return (
                                            <tr key={order.id} className="hover:bg-neutral-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <Link href={`/admin/orders/${order.id}`} className="font-mono text-primary font-medium flex items-center gap-1.5 hover:underline group">
                                                        {order.order_number}
                                                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    </Link>
                                                </td>
                                                <td className="px-6 py-4 text-neutral-600">
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 text-neutral-600">
                                                    {itemCount} item{itemCount !== 1 ? 's' : ''}
                                                </td>
                                                <td className="px-6 py-4 font-medium text-neutral-900">
                                                    {formatCurrency(Number(order.total))}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <span className={`inline-flex px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-widest ${order.status === 'delivered' ? 'bg-success/10 text-success' : order.status === 'cancelled' ? 'bg-error/10 text-error' : 'bg-warning/10 text-warning-dark'}`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
