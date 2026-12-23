import { NextRequest, NextResponse } from "next/server";
import { isSignedByPaystack } from "@/lib/paystack";
import { settleOrder } from "@/lib/orders";

export async function POST(req: NextRequest) {
    const payload = await req.text();
    if (!isSignedByPaystack(payload, req.headers.get("x-paystack-signature"))) {
        return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }
    try {
        const event = JSON.parse(payload);
        if (event.event === "charge.success") await settleOrder(event.data.reference);
        return NextResponse.json({ received: true });
    } catch (e) {
        console.error("Paystack webhook failed:", e);
        // A non-200 answer makes Paystack try again later.
        return NextResponse.json({ message: "Try again" }, { status: 500 });
    }
}
