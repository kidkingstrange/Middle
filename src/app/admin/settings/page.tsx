import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailEnabled } from "@/lib/resend";
import { PageHead } from "@/components/admin/parts";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettings() {
    await requireAdmin();
    // The alert address is hidden from every ordinary login, so the server reads this row.
    const { data, error } = await createAdminClient().from("store_settings").select("*").eq("id", true).single();
    if (error) throw new Error(error.message);
    return (
        <>
            <PageHead title="Settings" note="Changes show in the shop as soon as you save." />
            {!emailEnabled() && <p className="mb-6 rounded-md border border-destructive bg-white p-4"><b className="font-semibold">Email is not connected.</b> Receipts, delivery updates and order alerts are not being sent. Set RESEND_API_KEY and EMAIL_FROM on your host to turn them on.</p>}
            <SettingsForm values={data} />
        </>
    );
}
