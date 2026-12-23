import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { Empty, PageHead, Panel } from "@/components/admin/parts";

export const metadata: Metadata = { title: "Emails" };

export default async function AdminEmails() {
    const db = await requireAdmin();
    const [{ data, error }, { count }] = await Promise.all([
        db.from("email_campaigns").select("id,name,subject,sent_at,created_at,stats").order("created_at", { ascending: false }),
        db.from("subscribers").select("id", { count: "exact", head: true }).eq("subscribed", true),
    ]);
    if (error) throw new Error(error.message);
    return (
        <>
            <PageHead title="Emails" note={`${count ?? 0} on the mailing list`}><Link href="/admin/emails/new" className="btn-primary">Write an email</Link></PageHead>
            <Panel>{data.length === 0 ? <Empty>Emails you send will be listed here.</Empty> : (
                <ul className="divide-y">{data.map((c) => (
                    <li key={c.id} className="flex justify-between gap-4 px-5 py-4"><span><span className="block font-medium">{c.subject}</span><span className="text-sm text-sub">{c.name}</span></span><span className="text-right"><span className="block">{c.stats?.sent ?? c.stats?.target_count ?? 0} sent</span><span className="text-sm text-sub">{formatDate(c.sent_at ?? c.created_at)}</span></span></li>
                ))}</ul>
            )}</Panel>
        </>
    );
}
