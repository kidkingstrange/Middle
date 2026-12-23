import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Returns", alternates: { canonical: "/returns" } };
export const revalidate = 60;

/** The owner writes this in Admin > Settings. Until then the page does not exist. */
export default async function ReturnsPage() {
    const { returnsPolicy, email, whatsapp } = await getSettings();
    if (!returnsPolicy) notFound();
    return (
        <div className="container pb-20 pt-8 md:pt-12">
            <h1 className="mb-8 text-4xl md:text-6xl">Returns</h1>
            <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed">{returnsPolicy}</p>
            {(whatsapp || email) && <p className="mt-8 flex flex-wrap gap-3">
                {whatsapp && <a className="btn-primary" href={`https://wa.me/${whatsapp}`}>Message us on WhatsApp</a>}
                {email && <a className="btn-outline" href={`mailto:${email}`}>Email us</a>}
            </p>}
        </div>
    );
}
