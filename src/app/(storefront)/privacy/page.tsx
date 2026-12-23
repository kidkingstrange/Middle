import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };

export const revalidate = 60;

const PARTS: [string, string][] = [
    ["What we keep", "Your name, email, phone number and delivery address, together with what you ordered. If you make an account, we keep your login. If you join the mailing list, we keep your email address."],
    ["What we don't see", "Card and bank details. You enter those on Paystack's page and they stay with Paystack."],
    ["Why we keep it", "To deliver your order, show you its progress and send your receipt. We send news and offers only if you signed up, and every one has an unsubscribe link."],
    ["On your device", "Your bag and saved items are stored in your browser. If you log in, a cookie keeps you logged in. We don't use advertising cookies."],
    ["If you write a review", "Your first name, your rating and your words appear on the product page for anyone to read."],
    ["Who else handles it", "Paystack takes payments, Supabase stores our records and Resend sends our emails. Whoever delivers your order gets your name, phone number and address."],
];

export default async function PrivacyPage() {
    const { email } = await getSettings();
    return (
        <div className="container pb-20 pt-8 md:pt-12">
            <h1 className="mb-8 text-4xl md:text-6xl">Privacy</h1>
            <div className="max-w-2xl space-y-8">
                {PARTS.map(([h, t]) => <section key={h}><h2 className="text-xl">{h}</h2><p className="mt-2 text-lg leading-relaxed text-sub">{t}</p></section>)}
                {email && <p className="text-lg">To see, correct or delete what we hold about you, write to <a className="link" href={`mailto:${email}`}>{email}</a>.</p>}
            </div>
        </div>
    );
}
