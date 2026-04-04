import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { Users, Search, MoreHorizontal, Mail, ExternalLink, CalendarDays } from "lucide-react";
import { redirect } from "next/navigation";

export const metadata = {
    title: 'Customers | Admin Dashboard',
};

export default async function CustomersAdminPage() {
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

    // Fetch all customers ordered by newest first
    const { data: customers, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching customers:", error);
    }

    const customerList = customers || [];

    // Analytics snapshot
    const totalCustomers = customerList.length;
    const totalVIPs = customerList.filter(c => c.customer_segment === 'vip').length;
    const totalRevenue = customerList.reduce((acc, curr) => acc + Number(curr.total_spent || 0), 0);

    return (
        <div className="flex-1 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-neutral-900 tracking-tight">Customers</h1>
                    <p className="text-neutral-500 mt-1">Manage users, view purchase history, and target segments.</p>
                </div>
            </div>

            {/* Top Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-primary-faint text-primary rounded-xl">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Total Customers</p>
                        <p className="text-2xl font-bold text-neutral-900">{totalCustomers}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-accent/10 text-accent rounded-xl">
                        <CalendarDays className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Total LTV Revenue</p>
                        <p className="text-2xl font-bold text-neutral-900">{formatCurrency(totalRevenue)}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-success/10 text-success rounded-xl">
                        <ExternalLink className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">VIP Members</p>
                        <p className="text-2xl font-bold text-neutral-900">{totalVIPs}</p>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row gap-4 items-center justify-between bg-neutral-50/50">
                    <div className="relative w-full sm:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            className="w-full pl-9 pr-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <select className="w-full sm:w-auto bg-white border border-neutral-200 text-neutral-700 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20">
                            <option value="all">All Segments</option>
                            <option value="vip">VIP Only</option>
                            <option value="returning">Returning</option>
                            <option value="new">New Customers</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                                <th className="px-6 py-4">Customer</th>
                                <th className="px-6 py-4">Status / Segment</th>
                                <th className="px-6 py-4">Orders</th>
                                <th className="px-6 py-4">Total Spent</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 text-sm">
                            {customerList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-neutral-500">
                                        <Users className="w-8 h-8 mx-auto text-neutral-300 mb-3" />
                                        <p>No customers found.</p>
                                    </td>
                                </tr>
                            ) : (
                                customerList.map((customer) => (
                                    <tr key={customer.id} className="hover:bg-neutral-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary-faint text-primary-dark flex items-center justify-center font-serif font-bold tracking-tighter shrink-0">
                                                    {(customer.first_name?.[0] || customer.email[0]).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-neutral-900">
                                                        {customer.first_name ? `${customer.first_name} ${customer.last_name || ''}` : 'Guest User'}
                                                    </p>
                                                    <p className="text-neutral-500 text-xs flex items-center gap-1.5 mt-0.5">
                                                        <Mail className="w-3 h-3" />
                                                        {customer.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${customer.customer_segment === 'vip' ? 'bg-accent/10 text-accent-hover' : customer.customer_segment === 'returning' ? 'bg-primary/10 text-primary-dark' : 'bg-neutral-100 text-neutral-600'}`}>
                                                {customer.customer_segment || 'New'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-neutral-600 font-medium">
                                            {customer.total_orders || 0}
                                        </td>
                                        <td className="px-6 py-4 text-neutral-900 font-semibold">
                                            {formatCurrency(Number(customer.total_spent || 0))}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link href={`/admin/customers/${customer.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-neutral-400 hover:text-primary hover:bg-primary-faint transition-colors">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-neutral-200 p-4 flex items-center justify-between text-sm text-neutral-500 bg-neutral-50/50">
                    <p>Showing <span className="font-medium text-neutral-900">{customerList.length}</span> customers</p>
                    {/* Pagination omitted for brevity in MVP */}
                </div>
            </div>
        </div>
    );
}
