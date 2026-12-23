import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { hasDatabase } from "@/lib/config";
import type { Address } from "@/types";
import { CheckoutForm, type Details } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

async function knownDetails(): Promise<Details | null> {
    if (!hasDatabase) return null;
    const db = createClient();
    const { data: { user } } = await db.auth.getUser();
    if (!user) return null;
    const { data } = await db.from("customers").select("first_name,last_name,phone,address").eq("id", user.id).maybeSingle();
    const address = (data?.address ?? {}) as Partial<Address>;
    return {
        email: user.email ?? "", phone: data?.phone ?? "", name: [data?.first_name, data?.last_name].filter(Boolean).join(" "),
        street: address.street ?? "", city: address.city ?? "", state: address.state ?? "",
    };
}

export default async function CheckoutPage() {
    return <CheckoutForm known={await knownDetails()} />;
}
