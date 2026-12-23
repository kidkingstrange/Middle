import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/auth";
import { campaignBody, campaignHtml } from "@/lib/emails";
import { emailEnabled, mailer } from "@/lib/resend";

const schema = z.object({
    name: z.string().trim().min(1).max(120),
    subject: z.string().trim().min(1).max(200),
    segment: z.enum(["all", "newsletter", "new", "returning", "vip"]),
    message: z.string().trim().min(1).max(10000),
});

type Row = { id: string; email: string };
/** Supabase returns 1,000 rows at most, so a longer list has to be read in pages. */
async function everyRow(page: (from: number, to: number) => PromiseLike<{ data: Row[] | null; error: { message: string } | null }>) {
    const rows: Row[] = [];
    for (;;) {
        const { data, error } = await page(rows.length, rows.length + 999);
        if (error) throw new Error(error.message);
        if (!data?.length) return rows;
        rows.push(...data);
    }
}

export async function POST(req: NextRequest) {
    if (!(await isAdmin())) return NextResponse.json({ message: "Admins only." }, { status: 403 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ message: "Fill in every field." }, { status: 400 });
    if (!emailEnabled()) return NextResponse.json({ message: "Email is not set up. Add RESEND_API_KEY and EMAIL_FROM first. Nothing was sent." }, { status: 503 });
    const { name, subject, segment, message } = parsed.data;
    const db = createAdminClient();

    const people = new Map<string, string>(); // email -> unsubscribe id; one email per person
    try {
        if (segment !== "newsletter") {
            const customers = await everyRow((from, to) => {
                const query = db.from("customers").select("id,email").eq("email_opt_in", true);
                return (segment === "all" ? query : query.eq("customer_segment", segment)).order("id").range(from, to);
            });
            customers.forEach((c) => people.set(c.email.toLowerCase(), c.id));
        }
        if (segment === "newsletter" || segment === "all") {
            const subscribers = await everyRow((from, to) => db.from("subscribers").select("id,email").eq("subscribed", true).order("id").range(from, to));
            subscribers.forEach((s) => people.has(s.email) || people.set(s.email, s.id));
        }
        // An unsubscribe always wins, even if the same address also has an account.
        const out = await everyRow((from, to) => db.from("subscribers").select("id,email").eq("subscribed", false).order("id").range(from, to));
        out.forEach((s) => people.delete(s.email));
    } catch (e) {
        console.error("Campaign list failed:", e);
        return NextResponse.json({ message: "Could not load the mailing list. Nothing was sent." }, { status: 500 });
    }
    if (!people.size) return NextResponse.json({ message: "Nobody is in that group yet." }, { status: 400 });

    const emails = Array.from(people, ([to, id]) => ({ from: process.env.EMAIL_FROM!, to, subject, html: campaignHtml(message, id) }));

    let sent = 0;
    let failure = "";
    for (let i = 0; i < emails.length && !failure; i += 100) { // Resend takes 100 per call
        const batch = emails.slice(i, i + 100);
        const { error } = await mailer().batch.send(batch);
        if (error) failure = error.message;
        else sent += batch.length;
    }

    if (sent) {
        const { error } = await db.from("email_campaigns").insert({
            name, subject, body_html: campaignBody(message), segment_filter: { segment }, status: "sent",
            sent_at: new Date().toISOString(), stats: { target_count: emails.length, sent },
        });
        if (error) console.error("Campaign was sent but not logged:", error);
    }
    if (failure) return NextResponse.json({ message: `Sent to ${sent} of ${emails.length}, then stopped: ${failure}` }, { status: 502 });
    return NextResponse.json({ sent });
}
