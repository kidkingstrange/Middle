'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function NewCampaignPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        subject: "",
        segment: "all",
        bodyHtml: ""
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch('/api/emails/recommend', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to dispatch email campaign');
            }

            router.push('/admin/emails');
            router.refresh();

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex-1 max-w-4xl space-y-8">
            <div className="flex items-center gap-4">
                <Link href="/admin/emails" className="p-2 border border-neutral-200 rounded-lg bg-white text-neutral-500 hover:text-primary transition-colors hover:border-primary/30">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-serif font-bold text-neutral-900 tracking-tight">Draft Campaign</h1>
                    <p className="text-neutral-500 mt-1">Create a new marketing email to send to your customers.</p>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-error/10 text-error border border-error/20 rounded-xl text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 md:p-8 space-y-8">

                {/* Meta Config */}
                <div className="space-y-6">
                    <h2 className="text-base font-semibold text-neutral-900 border-b border-neutral-100 pb-2">Campaign Settings</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-700">Internal Campaign Name</label>
                            <Input
                                name="name"
                                placeholder="e.g. Summer Sale 2024"
                                required
                                value={formData.name}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-700">Target Audience Segment</label>
                            <select
                                name="segment"
                                required
                                value={formData.segment}
                                onChange={handleInputChange}
                                className="w-full flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="all">Every Customer (All)</option>
                                <option value="vip">VIPs Only</option>
                                <option value="returning">Returning Customers</option>
                                <option value="new">New Customers</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Email Content */}
                <div className="space-y-6">
                    <h2 className="text-base font-semibold text-neutral-900 border-b border-neutral-100 pb-2">Email Content</h2>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-neutral-700">Subject Line</label>
                        <Input
                            name="subject"
                            placeholder="Don't miss out on these new arrivals..."
                            required
                            value={formData.subject}
                            onChange={handleInputChange}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-neutral-700">HTML Body</label>
                        <p className="text-xs text-neutral-500 mb-2">Write raw HTML for the email structural content. (Tailwind is not supported in most email clients, use inline styles). We recommend recommending specific items manually here for this baseline tier.</p>
                        <textarea
                            name="bodyHtml"
                            rows={12}
                            required
                            placeholder="<h1>Hello VIPs!</h1><p>We thought you might like our new Gold Rings...</p>"
                            value={formData.bodyHtml}
                            onChange={handleInputChange}
                            className="w-full flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 font-mono custom-scrollbar"
                        ></textarea>
                    </div>
                </div>

                {/* Actions */}
                <div className="pt-6 border-t border-neutral-100 flex justify-end gap-4">
                    <Link href="/admin/emails" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-6 py-2">
                        Cancel
                    </Link>
                    <Button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2 px-8">
                        {isSubmitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <>
                                <Send className="w-4 h-4" />
                                Send Blast Now
                            </>
                        )}
                    </Button>
                </div>

            </form>
        </div>
    );
}
