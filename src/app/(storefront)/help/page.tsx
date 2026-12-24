import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/config";
import { getSettings, type Settings } from "@/lib/settings";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Delivery and payment", alternates: { canonical: "/help" } };

export const revalidate = 60;

const questions = (s: Settings): [string, string][] => [
    ["What does delivery cost?", `${formatCurrency(s.deliveryFee)} per order, to any state in Nigeria. It stays the same however many items you buy.${s.freeDeliveryOver ? ` Orders of ${formatCurrency(s.freeDeliveryOver)} or more are delivered free.` : ""}${store.showDownloads ? " Downloads have no delivery charge." : ""}`],
    ...(s.deliveryTime ? [["How long does delivery take?", s.deliveryTime] as [string, string]] : []),
    ["How can I pay?", "By card, bank transfer or USSD. Payment happens on Paystack's own page, so we never see or store your card details."],
    ["Do I need an account?", "No. Check out as a guest and we give you a private link to your order. With an account, all your orders are listed in one place."],
    ["How do I follow my order?", "Open your order page. It shows when we are packing your order, when it is on the way and when it has arrived. The link appears right after you pay."],
    ...(store.showDownloads ? [["Where is my download?", "On your order page, as soon as the payment clears. You can come back and download it again."] as [string, string]] : []),
    ["I was charged but my order says unpaid.", "Bank transfers can take a few minutes to confirm. Open your order page again and it checks with Paystack for you. Please don't pay a second time."],
];

export default async function HelpPage() {
    const settings = await getSettings();
    const { whatsapp, email } = settings;
    return (
        <div className="container grid gap-10 pb-20 pt-8 md:pt-12 lg:grid-cols-[1fr_1.6fr]">
            <div>
                <h1 className="text-4xl md:text-6xl">Delivery and payment</h1>
                {(whatsapp || email) && (
                    <p className="mt-6 flex flex-wrap gap-3">
                        {whatsapp && <a className="btn-primary" href={`https://wa.me/${whatsapp}`}>Message us on WhatsApp</a>}
                        {email && <a className="btn-outline" href={`mailto:${email}`}>Email us</a>}
                    </p>
                )}
            </div>
            <div className="divide-y border-y">
                {questions(settings).map(([q, a]) => (
                    <section key={q} className="py-6"><h2 className="text-xl">{q}</h2><p className="mt-2 max-w-prose text-lg leading-relaxed text-sub">{a}</p></section>
                ))}
                <p className="flex gap-6 py-6"><Link href="/orders" className="link">See your orders</Link>{settings.returnsPolicy && <Link href="/returns" className="link">Returns</Link>}</p>
            </div>
        </div>
    );
}
