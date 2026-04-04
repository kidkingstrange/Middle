import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Mail, Plus, Send, Clock, CheckCircle2, Search, MoreHorizontal } from "lucide-react";
import { redirect } from "next/navigation";

export const metadata = {
    title: 'Email Campaigns | Admin Dashboard',
};

export default async function CampaignsAdminPage() {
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

    // Fetch Campaigns
    const { data: campaigns } = await supabase
        .from('email_campaigns')
        .select('*')
        .order('created_at', { ascending: false });

    const campaignList = campaigns || [];

    const sentCount = campaignList.filter(c => c.status === 'sent').length;
    const draftCount = campaignList.filter(c => c.status === 'draft').length;

    return (
        <div className="flex-1 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-neutral-900 tracking-tight">Email Campaigns</h1>
                    <p className="text-neutral-500 mt-1">Manage marketing blasts and target customer segments.</p>
                </div>
                <Link href="/admin/emails/new" className="btn-primary h-11 px-6 shadow-md flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    New Campaign
                </Link>
            </div>

            {/* Top Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-primary-faint text-primary rounded-xl">
                        <Mail className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Total Campaigns</p>
                        <p className="text-2xl font-bold text-neutral-900">{campaignList.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-success/10 text-success rounded-xl">
                        <Send className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Sent Blasts</p>
                        <p className="text-2xl font-bold text-neutral-900">{sentCount}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-neutral-100 text-neutral-500 rounded-xl">
                        <Clock className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Drafts</p>
                        <p className="text-2xl font-bold text-neutral-900">{draftCount}</p>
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
                            placeholder="Search campaigns..."
                            className="w-full pl-9 pr-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                                <th className="px-6 py-4">Campaign Name</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Target Segment</th>
                                <th className="px-6 py-4">Date Created</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 text-sm">
                            {campaignList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-neutral-500">
                                        <Mail className="w-8 h-8 mx-auto text-neutral-300 mb-3" />
                                        <p>No email campaigns found.</p>
                                    </td>
                                </tr>
                            ) : (
                                campaignList.map((campaign) => (
                                    <tr key={campaign.id} className="hover:bg-neutral-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-neutral-900">{campaign.name}</p>
                                            <p className="text-neutral-500 text-xs mt-0.5 truncate max-w-xs">{campaign.subject}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${campaign.status === 'sent' ? 'bg-success/10 text-success' : 'bg-neutral-100 text-neutral-600'}`}>
                                                {campaign.status === 'sent' && <CheckCircle2 className="w-3 h-3" />}
                                                {campaign.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                            <span className="px-2 py-1 bg-primary-faint text-primary-dark rounded text-xs lowercase font-medium">@{(campaign.segment_filter as any)?.segment || 'all'}</span>
                                        </td>
                                        <td className="px-6 py-4 text-neutral-600">
                                            {new Date(campaign.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-neutral-400 hover:text-primary hover:bg-primary-faint transition-colors">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
