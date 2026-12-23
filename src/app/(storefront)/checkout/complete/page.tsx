import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { hasDatabase } from "@/lib/config";
import { getOrderByReference } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Paystack sends buyers here. The order page itself confirms the payment. */
export default async function CompletePage({ searchParams }: { searchParams: { reference?: string } }) {
    const order = hasDatabase && typeof searchParams.reference === "string" ? await getOrderByReference(searchParams.reference) : null;
    if (order) redirect(`/order/${order.access_token}?placed=1`);
    return (
        <div className="container min-h-[60vh] pt-16">
            <h1 className="text-4xl md:text-6xl">We can&apos;t find that order.</h1>
            <p className="mt-4 max-w-prose text-lg text-sub">If you have just paid, don&apos;t pay again. Your receipt email has a link to your order.</p>
            <Link href="/help" className="btn-primary mt-7">Get help</Link>
        </div>
    );
}
