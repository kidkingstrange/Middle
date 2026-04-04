import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

// Ensure we use the service role key to bypass RLS internally for order creation
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
    try {
        const payload = await req.text();
        const signature = req.headers.get("x-paystack-signature");

        if (!signature || !process.env.PAYSTACK_SECRET_KEY) {
            return NextResponse.json({ message: "Invalid configuration or signature." }, { status: 400 });
        }

        // 1. Verify Paystack Signature
        const hash = crypto
            .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
            .update(payload)
            .digest("hex");

        if (hash !== signature) {
            return NextResponse.json({ message: "Invalid Signature." }, { status: 401 });
        }

        const event = JSON.parse(payload);

        // 2. We only care about successful charges
        if (event.event === "charge.success") {
            const data = event.data;
            const metadata = data.metadata;

            // Build the fundamental Order Record
            const orderTotal = data.amount / 100; // Paystack sends in Kobo, restore to NGN
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const hasShipping = metadata.custom_fields?.find((f: any) => f.variable_name === 'shipping_cost');
            const shippingCost = hasShipping ? 2500 : 0; // Mock parity with frontend

            const orderData = {
                customer_id: metadata.user_id || null, // Could be null for guest checkouts
                order_number: data.reference,
                total: orderTotal,
                subtotal: orderTotal - shippingCost,
                shipping_cost: shippingCost,
                items: metadata.cart_items || [],
                payment_status: "paid",
                payment_reference: data.id.toString(), // Paystack Transaction ID
                shipping_address: metadata.shipping_address || null,
                status: "processing", // Replaces fulfillment_status conceptually in base schema
                email: data.customer.email
            };

            // 3. Insert into Supabase Orders table
            const { data: orderResult, error: orderError } = await supabase
                .from("orders")
                .insert(orderData)
                .select()
                .single();

            if (orderError || !orderResult) {
                console.error("Supabase Order Creation Error:", orderError);
                return NextResponse.json({ message: "Failed to persist order.", error: orderError }, { status: 500 });
            }

            // 3b. Customer Auto-Segmentation CRM Loop
            if (metadata.user_id) {
                const { data: customer } = await supabase
                    .from('customers')
                    .select('total_spent, total_orders')
                    .eq('id', metadata.user_id)
                    .single();

                if (customer) {
                    const newTotalSpent = Number(customer.total_spent || 0) + orderTotal;
                    const newTotalOrders = Number(customer.total_orders || 0) + 1;

                    // Segmentation Rules
                    let segment = 'new';
                    if (newTotalSpent > 500000) segment = 'vip';
                    else if (newTotalSpent >= 50000) segment = 'returning';

                    await supabase
                        .from('customers')
                        .update({
                            total_spent: newTotalSpent,
                            total_orders: newTotalOrders,
                            customer_segment: segment,
                            last_order_date: new Date().toISOString()
                        })
                        .eq('id', metadata.user_id);
                }
            }

            // 4. Decrement inventory for Physical products
            for (const item of metadata.cart_items) {
                if (item.product_type === 'physical') {
                    // Call a supabase RPC or execute a raw update
                    // "Decrement standard stock"
                    const { data: currentProduct } = await supabase
                        .from('products')
                        .select('stock_quantity')
                        .eq('id', item.id)
                        .single();

                    if (currentProduct) {
                        await supabase
                            .from('products')
                            .update({ stock_quantity: Math.max(0, currentProduct.stock_quantity - item.quantity) })
                            .eq('id', item.id);
                    }
                }
            }

            return NextResponse.json({ message: "Webhook successful" }, { status: 200 });
        }

        // Return 200 for other Paystack events that we don't care about handling to avoid retries
        return NextResponse.json({ message: "Event ignored" }, { status: 200 });

    } catch (error: unknown) {
        console.error("Webhook Error:", error);
        return NextResponse.json({ message: "Server Error", details: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
    }
}
