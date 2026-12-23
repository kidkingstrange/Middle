import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasDatabase } from "@/lib/config";

export async function POST(req: NextRequest) {
    const parsed = z.object({ email: z.string().trim().toLowerCase().email().max(200) }).safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ message: "That email address doesn't look right." }, { status: 400 });
    if (!hasDatabase) return NextResponse.json({ message: "Sign-ups open when the shop goes live." }, { status: 503 });

    const { error } = await createAdminClient().from("subscribers")
        .upsert({ email: parsed.data.email, subscribed: true }, { onConflict: "email" });
    if (error) {
        console.error("Newsletter sign-up failed:", error);
        return NextResponse.json({ message: "We couldn't save that. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
}
