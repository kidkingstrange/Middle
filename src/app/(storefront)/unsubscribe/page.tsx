import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasDatabase } from "@/lib/config";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

async function unsubscribe(form: FormData) {
    "use server";
    const id = String(form.get("id") ?? "");
    if (!hasDatabase || !/^[0-9a-f-]{36}$/i.test(id)) redirect("/unsubscribe?done=0");
    const db = createAdminClient();
    // The id is a customer or a subscriber; a "no" is stored for the address in both places.
    const [{ data: customer }, { data: subscriber }] = await Promise.all([
        db.from("customers").select("email").eq("id", id).maybeSingle(),
        db.from("subscribers").select("email").eq("id", id).maybeSingle(),
    ]);
    const email = (customer?.email ?? subscriber?.email)?.toLowerCase();
    if (!email) redirect("/unsubscribe?done=0");
    const results = await Promise.all([
        db.from("customers").update({ email_opt_in: false }).eq("email", email),
        db.from("subscribers").upsert({ email, subscribed: false }, { onConflict: "email" }),
    ]);
    redirect(`/unsubscribe?done=${results.some((r) => r.error) ? 0 : 1}`);
}

export default function UnsubscribePage({ searchParams }: { searchParams: { id?: string; done?: string } }) {
    return (
        <div className="container min-h-[60vh] pt-16">
            {searchParams.done === "1" ? <><h1 className="text-4xl md:text-6xl">You&apos;re off the list.</h1><p className="mt-4 text-lg text-sub">We&apos;ll only write about orders you place.</p></>
                : searchParams.done || !searchParams.id ? <><h1 className="text-4xl md:text-6xl">That link didn&apos;t work.</h1><p className="mt-4 text-lg text-sub">Open the unsubscribe link in our latest email and try again.</p></>
                : <form action={unsubscribe}><h1 className="mb-7 text-4xl md:text-6xl">Stop our news and offers?</h1><input type="hidden" name="id" value={searchParams.id} /><button className="btn-primary">Unsubscribe</button></form>}
        </div>
    );
}
