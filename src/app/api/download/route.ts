import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOrderByToken } from "@/lib/orders";
import { alertMissingFile } from "@/lib/emails";
import { hasDatabase } from "@/lib/config";

/** Sends a buyer to a short-lived link for a file they have paid for. */
export async function GET(req: NextRequest) {
    const token = req.nextUrl.searchParams.get("order") ?? "";
    const productId = req.nextUrl.searchParams.get("product") ?? "";
    const order = hasDatabase ? await getOrderByToken(token) : null;
    const bought = order?.payment_status === "paid" && order.items.some((i) => i.product_id === productId && i.product_type === "digital");
    if (!bought) return NextResponse.json({ message: "No paid order found for this download." }, { status: 404 });

    const db = createAdminClient();
    const { data: file } = await db.from("product_files").select("path").eq("product_id", productId).maybeSingle();
    if (file?.path) {
        const { data } = await db.storage.from("digital-products").createSignedUrl(file.path, 300, { download: true });
        if (data?.signedUrl) return NextResponse.redirect(data.signedUrl);
    }
    console.error(`Order ${order!.order_number}: no downloadable file for product ${productId}`);
    await alertMissingFile(order!, order!.items.find((i) => i.product_id === productId)!.name);
    return NextResponse.redirect(new URL(`/order/${token}?missing=1`, req.url));
}
